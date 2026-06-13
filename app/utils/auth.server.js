import db from "../db.server";
import { redirect } from "react-router";

export async function requireOnboarded(request, shop) {
  const settings = await db.merchantSettings.findUnique({ where: { shop } });
  if (!settings?.isOnboarded) {
    const url = new URL(request.url);
    throw redirect(`/app?${url.searchParams.toString()}`);
  }
}