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

// First check specific match
const specificField = await db.uploadField.findFirst({
  where: {
    shop,
    isEnabled: true,
    isGlobal: false,
    linkedProductIds: { contains: gid },
  },
});

if (specificField) return Response.json({ found: true, config: specificField }, { headers: corsHeaders });

// Fall back to global
const globalField = await db.uploadField.findFirst({
  where: { shop, isEnabled: true, isGlobal: true },
});

if (!globalField) return Response.json({ found: false }, { headers: corsHeaders });

return Response.json({ found: true, config: globalField }, { headers: corsHeaders });
};