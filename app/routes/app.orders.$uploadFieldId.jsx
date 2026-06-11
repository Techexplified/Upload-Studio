import { useLoaderData } from "react-router";
import { authenticate } from "../shopify.server";
import { requireOnboarded } from "../utils/auth.server";
import db from "../db.server";

export const loader = async ({ request, params }) => {
  const { session } = await authenticate.admin(request);
  const shop = session.shop;
  await requireOnboarded(shop);

  const uploadField = await db.uploadField.findUnique({
    where: { id: params.uploadFieldId },
  });

  return { uploadField };
};

export default function OrdersPage() {
  const { uploadField } = useLoaderData();

  return (
    <div className="p-8">
      <p className="text-sm text-gray-500">Dashboard / Orders</p>
      <h1 className="text-2xl font-bold mt-1">{uploadField?.name} Order List</h1>
      <p className="text-gray-500 mt-1">Orders page coming soon.</p>
    </div>
  );
}   