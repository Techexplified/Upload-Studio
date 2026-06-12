import db from "../db.server";

export async function processShopifyOrders(admin, shop) {
  // Fetch recent orders from Shopify with line item properties
  const res = await admin.graphql(`
    query {
      orders(first: 50, sortKey: CREATED_AT, reverse: true) {
        nodes {
          id
          name
          email
          createdAt
          totalPriceSet {
            shopMoney {
              amount
            }
          }
          billingAddress {
            firstName
            lastName
          }
          lineItems(first: 10) {
            nodes {
              customAttributes {
                key
                value
              }
            }
          }
        }
      }
    }
  `);

  const data = await res.json();
  const orders = data?.data?.orders?.nodes || [];

  for (const order of orders) {
    for (const lineItem of order.lineItems.nodes) {
      const uploadProp = lineItem.customAttributes.find(a => a.key === "_upload_id");
      if (!uploadProp) continue;

      const uploadIds = uploadProp.value.split(",").map(id => id.trim());
      const pendingRecords = await Promise.all(
        uploadIds.map(id => db.pendingUpload.findUnique({ where: { id } }))
      );
      const validRecords = pendingRecords.filter(Boolean);
      if (!validRecords.length) continue;

      // Check if order already exists to avoid duplicates
      const shopifyOrderId = order.id.replace("gid://shopify/Order/", "");
      const existing = await db.order.findFirst({
        where: { shop, shopifyOrderId }
      });
      if (existing) continue;

      await db.order.create({
        data: {
          shop,
          uploadFieldId: validRecords[0].uploadFieldId || "",
          shopifyOrderId,
          customerName: `${order.billingAddress?.firstName || ""} ${order.billingAddress?.lastName || ""}`.trim(),
          customerEmail: order.email || "",
          amount: parseFloat(order.totalPriceSet.shopMoney.amount || "0"),
          fileUrl: validRecords.map(r => r.fileUrl).join("|"),
          fileType: validRecords.map(r => r.fileType).join("|"),
          status: "PENDING",
          createdAt: new Date(order.createdAt),
        },
      });

      await Promise.all(
        uploadIds.map(id => db.pendingUpload.delete({ where: { id } }))
      );
    }
  }

  return { success: true };
}