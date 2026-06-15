import { authenticate } from "../shopify.server";
import db from "../db.server";

export const loader = async ({ request, params }) => {
  await authenticate.admin(request);
  const order = await db.order.findUnique({
    where: { id: params.orderId },
    select: { fileUrl: true, fileType: true },
  });
  if (!order) return new Response("Not found", { status: 404 });
  return new Response(JSON.stringify(order), {
    headers: { "Content-Type": "application/json" },
  });
};