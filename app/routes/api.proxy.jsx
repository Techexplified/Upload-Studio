import db from "../db.server";

export const loader = async ({ request }) => {
  const url = new URL(request.url);
  const uploadId = url.searchParams.get("upload_id");

  if (!uploadId) {
    return new Response(JSON.stringify({ error: "Missing upload_id" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const pending = await db.pendingUpload.findUnique({
    where: { id: uploadId },
    select: { fileName: true },
  });

  if (!pending) {
    return new Response(JSON.stringify({ error: "Not found" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  return new Response(JSON.stringify({ fileName: pending.fileName }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
};