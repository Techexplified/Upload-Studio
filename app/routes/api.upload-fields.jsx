import db from "../db.server";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export const loader = async ({ request }) => {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  const url = new URL(request.url);
  const shop = url.searchParams.get("shop");
  const productId = url.searchParams.get("productId");

  if (!shop || !productId) {
    return Response.json({ error: "Missing params" }, { status: 400, headers: corsHeaders });
  }

  const gid = `gid://shopify/Product/${productId}`;


const uploadField = await db.uploadField.findFirst({
  where: {
    shop,
    isEnabled: true,
    linkedProductIds: { contains: gid },
  },
});

if (!uploadField) return Response.json({ found: false }, { headers: corsHeaders });

return Response.json({ found: true, config: uploadField }, { headers: corsHeaders });
}
