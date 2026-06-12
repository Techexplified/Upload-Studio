import { authenticate } from "../shopify.server";
import db from "../db.server";

export const action = async ({ request }) => {
  console.log("WEBHOOK HIT");
  const { topic, shop, payload } = await authenticate.webhook(request);

  console.log("topic:", topic, "shop:", shop);
  console.log("payload:", JSON.stringify(payload).slice(0, 200));

  if (topic !== "ORDERS_CREATE") {
    return new Response("Unhandled topic", { status: 404 });
  }

  // Extract line item properties to find _upload_id
  const lineItems = payload.line_items || [];
  console.log("lineItems count:", lineItems.length);

  for (const lineItem of lineItems) {
    const properties = lineItem.properties || [];
    console.log("properties:", JSON.stringify(properties));

    const uploadProp = properties.find(p => p.name === "_upload_id");
    if (!uploadProp) continue;

    const uploadIds = uploadProp.value.split(",").map(id => id.trim());
    const pendingRecords = await Promise.all(
      uploadIds.map(id => db.pendingUpload.findUnique({ where: { id } }))
    );
    const validRecords = pendingRecords.filter(Boolean);
    if (!validRecords.length) continue;

    await db.order.create({
      data: {
        shop,
        uploadFieldId: validRecords[0].uploadFieldId || "",
        shopifyOrderId: String(payload.id),
        customerName: `${payload.billing_address?.first_name || ""} ${payload.billing_address?.last_name || ""}`.trim(),
        customerEmail: payload.email || "",
        amount: parseFloat(payload.total_price || "0"),
        fileUrl: validRecords.map(r => r.fileUrl).join("|"),
        fileType: validRecords.map(r => r.fileType).join("|"),
        status: "PENDING",
      },
    });

    await Promise.all(
      uploadIds.map(id => db.pendingUpload.delete({ where: { id } }))
    )
  };
  return new Response("OK", { status: 200 });
};