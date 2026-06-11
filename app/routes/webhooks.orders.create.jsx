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

    const uploadId = uploadProp.value;

    // Find the PendingUpload record
    const pending = await db.pendingUpload.findUnique({
      where: { id: uploadId },
    });

    if (!pending) continue;

    // Create the Order record
    await db.order.create({
      data: {
        shop,
        uploadFieldId: pending.uploadFieldId || "",
        shopifyOrderId: String(payload.id),
        customerName: `${payload.billing_address?.first_name || ""} ${payload.billing_address?.last_name || ""}`.trim(),
        customerEmail: payload.email || "",
        amount: parseFloat(payload.total_price || "0"),
        fileUrl: pending.fileUrl,
        fileType: pending.fileType,
        status: "PENDING",
      },
    });

    // Delete the PendingUpload record
    await db.pendingUpload.delete({
      where: { id: uploadId },
    });
  }

  return new Response("OK", { status: 200 });
};