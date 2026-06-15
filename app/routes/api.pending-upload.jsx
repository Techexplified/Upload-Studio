import db from "../db.server";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept",
  "Access-Control-Max-Age": "86400",
};

export const loader = async ({ request }) => {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }
  return new Response(null, { status: 405, headers: corsHeaders });
};

export const action = async ({ request }) => {
  const formData = await request.formData();
  const shop = formData.get("shop");
  const productId = formData.get("productId");
  const fileUrl = formData.get("fileUrl");
  const fileType = formData.get("fileType");
  const uploadFieldId = formData.get("uploadFieldId");
  const fileName = formData.get("fileName");

  console.log({ shop, productId, fileUrl: fileUrl?.slice(0, 50), fileType });

  if (!shop || !productId || !fileUrl) {
    return new Response(JSON.stringify({ error: "Missing params" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const pending = await db.pendingUpload.create({
    data: { shop, productId, fileUrl, fileType, uploadFieldId, fileName },
  });

  return new Response(JSON.stringify({ id: pending.id }), {
    status: 200,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
};
