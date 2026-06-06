import db from "../db.server";
import { redirect } from "react-router";

export async function requireOnboarded(shop) {
  const settings = await db.merchantSettings.findUnique({ where: { shop } });
  if (!settings?.isOnboarded) throw redirect("/app");
}