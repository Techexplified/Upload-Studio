import { useState, useEffect } from "react";
import { useLoaderData, useRevalidator, useFetcher, useNavigate } from "react-router";
import { authenticate } from "../shopify.server";
import { requireOnboarded } from "../utils/auth.server";
import { AppProvider } from "@shopify/polaris";
import enTranslations from "@shopify/polaris/locales/en.json";
import esTranslations from "@shopify/polaris/locales/es.json";
import frTranslations from "@shopify/polaris/locales/fr.json";
import deTranslations from "@shopify/polaris/locales/de.json";
import "@shopify/polaris/build/esm/styles.css";
import db from "../db.server";
import UploadFieldModal from "../components/UploadFieldModal.jsx";

// ─── Icons ────────────────────────────────────────────────────────────────────
const RefreshIcon = () => <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#0f172a] fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" /><path d="M21 3v5h-5" /><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" /><path d="M8 16H3v5" /></svg>;
const TotalUploadIcon = () => <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#00c48c] fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" /><path d="M12 12v9" /><path d="m16 16-4-4-4 4" /></svg>;
const ActiveOrderIcon = () => <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#6366f1] fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg"><path d="m7.5 4.27 9 5.15" /><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" /><path d="m3.3 7 8.7 5 8.7-5" /><path d="M12 22V12" /></svg>;
const StorageUsedIcon = () => <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#0ea5e9] fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg"><line x1="22" x2="2" y1="12" y2="12" /><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" /><line x1="6" x2="6.01" y1="16" y2="16" /><line x1="10" x2="10.01" y1="16" y2="16" /></svg>;
const EyeIcon = () => <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z" /><circle cx="12" cy="12" r="3" /></svg>;
const EditIcon = () => <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>;
const DotsIcon = () => <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" xmlns="http://www.w3.org/2000/svg"><circle cx="5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" /></svg>;
const SearchIcon = () => <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2 text-gray-400" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>;
const ChevronLeft = () => <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg"><path d="M15 18l-6-6 6-6" /></svg>;
const ChevronRight = () => <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg"><path d="M9 18l6-6-6-6" /></svg>;

const TRANSLATIONS = { en: enTranslations, es: esTranslations, fr: frTranslations, de: deTranslations };

// ─── Loader ───────────────────────────────────────────────────────────────────
export const loader = async ({ request }) => {
  const { session, admin } = await authenticate.admin(request);
  const shop = session.shop;
  await requireOnboarded(request, shop);

  const url = new URL(request.url);
  const dateRange = parseInt(url.searchParams.get("dateRange") || "30");

  const now = new Date();
  const currentStart = new Date(now);
  currentStart.setDate(now.getDate() - dateRange);
  const previousStart = new Date(currentStart);
  previousStart.setDate(currentStart.getDate() - dateRange);

  const [shopRes, uploadFields, productsRes, currentUploads, previousUploads, currentActiveOrders, previousActiveOrders, merchantSettings] = await Promise.all([
    admin.graphql(`query { shop { name email myshopifyDomain contactEmail } }`),
    db.uploadField.findMany({
      where: { shop },
      orderBy: { createdAt: "asc" },
      include: { _count: { select: { orders: true } } },
    }),
    admin.graphql(`query { products(first: 50) { nodes { id title } } }`),
    db.order.count({ where: { shop, createdAt: { gte: currentStart } } }),
    db.order.count({ where: { shop, createdAt: { gte: previousStart, lt: currentStart } } }),
    db.order.count({ where: { shop, status: "PENDING", createdAt: { gte: currentStart } } }),
    db.order.count({ where: { shop, status: "PENDING", createdAt: { gte: previousStart, lt: currentStart } } }),
    db.merchantSettings.findUnique({ where: { shop } }),
  ]);

  const products = (await productsRes.json())?.data?.products?.nodes || [];
  const shopData = (await shopRes.json())?.data?.shop;

  return { shopData, uploadFields, products, currentUploads, previousUploads, currentActiveOrders, previousActiveOrders, dateRange, language: merchantSettings?.language || "en" };
};

export const action = async ({ request }) => {
  const { session } = await authenticate.admin(request);
  const shop = session.shop;
  const formData = await request.formData();
  const intent = formData.get("intent");

  if (intent === "create_upload_field") {
    const data = JSON.parse(formData.get("data"));
    await db.uploadField.create({
      data: { shop, ...data }
    });
    return { success: true };
  }

  if (intent === "toggle_enable") {
    const id = formData.get("id");
    const isEnabled = formData.get("isEnabled") === "true";
    await db.uploadField.update({
      where: { id },
      data: { isEnabled: !isEnabled },
    });
    return { success: true };
  }

  if (intent === "update_upload_field") {
    const id = formData.get("id");
    const data = JSON.parse(formData.get("data"));
    await db.uploadField.update({
      where: { id },
      data,
    });
    return { success: true };
  }
};

// ─── Product Table ────────────────────────────────────────────────────────────
const PAGE_SIZE = 3;

function ProductTable({ uploadFields, onEdit, onToggleEnable }) {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [showAll, setShowAll] = useState(false);
  const [openDotsId, setOpenDotsId] = useState(null);

  const filtered = uploadFields.filter((f) =>
    f.name.toLowerCase().includes(search.toLowerCase())
  );

  const displayed = showAll
    ? filtered
    : filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);

  const storageLabel = (loc) =>
    loc === "APP_STORAGE" ? "App Storage" : loc === "GOOGLE_DRIVE" ? "Google Drive" : loc;

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4">
        <p className="font-semibold text-gray-900 text-sm">Product List</p>
        <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-1.5 bg-gray-50">
          <SearchIcon />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); setShowAll(false); }}
            className="text-sm bg-transparent outline-none text-gray-700 w-40"
          />
        </div>
      </div>

      {/* Column Headers */}
      <div className="grid grid-cols-[48px_1fr_140px_110px_80px] px-3.5 py-3 text-sm text-gray-600 font-medium bg-gray-50 mx-4 rounded-lg mb-1">
        <span>S.No</span>
        <span>Product Name</span>
        <span className="text-center">Uploads</span>
        <span>Stored At</span>
        <span className="text-right pr-6">Actions</span>
      </div>

      {/* Rows */}
      {displayed.length === 0 ? (
        <div className="py-12 text-center text-sm text-gray-400">
          {uploadFields.length === 0
            ? "No upload fields yet. Create one to get started."
            : "No results found."}
        </div>
      ) : (
        displayed.map((field, index) => {
          const sno = showAll ? index + 1 : (page - 1) * PAGE_SIZE + index + 1;
          return (
            <div
              key={field.id}
              onClick={() => navigate(`/app/orders/${field.id}`)}
              className={`grid grid-cols-[48px_1fr_140px_110px_80px] px-4 py-3.5 items-center mx-4 rounded-lg mb-1.5 hover:bg-gray-100 cursor-pointer transition-colors ${field.isEnabled ? "bg-gray-50" : "bg-gray-100 opacity-50"} `}
            >
              <span className="text-sm text-gray-400">{sno}</span>
              <span className="text-sm font-medium text-gray-900 truncate pr-4">{field.name}</span>
              <span className="text-sm text-gray-600 text-center">{field._count.orders} uploads</span>
              <span className="text-sm text-gray-600">{storageLabel(field.storageLocation)}</span>
              <div className="flex items-center relative">
                <button
                  onClick={(e) => { console.log("edit clicked", field); e.stopPropagation(); onEdit(field); }}
                  className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
                  title="Edit"
                >
                  <EditIcon />
                </button>
                <div className="relative">
                  <button
                    onClick={(e) => { e.stopPropagation(); setOpenDotsId(openDotsId === field.id ? null : field.id); }}
                    className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
                    title="More"
                  >
                    <DotsIcon />
                  </button>
                  {openDotsId === field.id && (
                    <div className="absolute right-0 top-8 bg-white border border-gray-200 rounded-lg shadow-lg z-10 min-w-[140px]">
                      <button
                        onClick={(e) => { e.stopPropagation(); onToggleEnable(field); setOpenDotsId(null); }}
                        className="w-full text-left px-4 py-2.5 text-sm cursor-pointer text-gray-700 hover:bg-gray-50"
                      >
                        {field.isEnabled ? "Disable" : "Enable"}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })
      )}

      {/* Footer */}
      {
        uploadFields.length > 0 && (
          <div className="flex items-center justify-between px-5 py-3">
            <p className="text-xs text-gray-400">
              Showing {displayed.length} of {filtered.length} products
            </p>
            {!showAll ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="p-1.5 rounded-md border border-gray-200 text-gray-500 disabled:opacity-30 hover:bg-gray-50"
                >
                  <ChevronLeft />
                </button>
                {Array.from({ length: totalPages }, (_, i) => (
                  <button
                    key={i}
                    onClick={() => setPage(i + 1)}
                    className={`w-7 h-7 rounded-md text-xs font-medium ${page === i + 1 ? "bg-[#008060] text-white" : "border border-gray-200 text-gray-600 hover:bg-gray-50"}`}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="p-1.5 rounded-md border border-gray-200 text-gray-500 disabled:opacity-30 hover:bg-gray-50"
                >
                  <ChevronRight />
                </button>
                <button
                  onClick={() => setShowAll(true)}
                  className="text-xs text-[#008060] font-medium hover:underline ml-2"
                >
                  View all products →
                </button>
              </div>
            ) : (
              <button
                onClick={() => { setShowAll(false); setPage(1); }}
                className="text-xs text-[#008060] font-medium hover:underline"
              >
                Show less ↑
              </button>
            )}
          </div>
        )
      }
    </div >
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function Dashboard() {
  const { shopData, uploadFields, products, currentUploads, previousUploads, currentActiveOrders, previousActiveOrders, dateRange: initialDateRange, language } = useLoaderData();
  const { revalidate } = useRevalidator();
  const [dateRange, setDateRange] = useState(String(initialDateRange));
  const fetcher = useFetcher();
  const [editingField, setEditingField] = useState(null);

  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set("dateRange", dateRange);
    window.history.replaceState({}, "", url);
    revalidate();
  }, [dateRange]);

const uploadPct = previousUploads === 0 ? 0 : Math.round(((currentUploads - previousUploads) / previousUploads) * 100);
const uploadBarWidth = previousUploads === 0 ? 0 : Math.min(Math.round((currentUploads / previousUploads) * 100), 100);
const orderPct = previousActiveOrders === 0 ? 0 : Math.round(((currentActiveOrders - previousActiveOrders) / previousActiveOrders) * 100);
const orderBarWidth = previousActiveOrders === 0 ? 0 : Math.min(Math.round((currentActiveOrders / previousActiveOrders) * 100), 100);

  const handleToggleEnable = (field) => {
    const fd = new FormData();
    fd.append("intent", "toggle_enable");
    fd.append("id", field.id);
    fd.append("isEnabled", String(field.isEnabled));
    fetcher.submit(fd, { method: "post" });
  };

  const greeting = shopData?.name || "Merchant";

  const dateRangeLabel = {
    "7": "last 7 days",
    "30": "last month",
    "90": "last 3 months",
    "180": "last 6 months",
    "365": "last year",
  };

  useEffect(() => {
    const handler = () => {
      if (document.visibilityState === "visible") revalidate();
    };
    document.addEventListener("visibilitychange", handler);
    return () => document.removeEventListener("visibilitychange", handler);
  }, []);

  return (
    <AppProvider i18n={TRANSLATIONS[language]}>
      <div className="min-h-screen bg-[#f1f2f4]">
        <div className="max-w-7xl mx-auto px-2 py-8">

          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
            <div className="flex flex-col gap-1">
              <p className="text-xs text-gray-500 mb-1">Dashboard</p>
              <h1 style={{ fontSize: "20px", fontWeight: "700" }} className="text-gray-900">Welcome back, {greeting} 👋</h1>
              <p className="text-sm text-gray-500 mt-1">Here's what's happening with your Upload Studio today</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="text-sm border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700 cursor-pointer"
              >
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 3 months</option>
                <option value="180">Last 6 months</option>
                <option value="365">Last 1 year</option>
              </select>
              <button
                onClick={revalidate}
                className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700 flex items-center gap-2 hover:bg-gray-50"
              >
                <RefreshIcon /> Refresh
              </button>
              <button className="text-sm bg-[#008060] text-white rounded-lg px-4 py-2 font-bold flex items-center gap-2 hover:bg-[#006e52]"
                onClick={() => { console.log("new field clicked"); setEditingField({}); }}
              >
                + New Upload Field
              </button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-[#eefcf6] p-2 rounded-lg"><TotalUploadIcon /></div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#eefcf6] text-xs font-semibold text-[#008060]">
                  {/* Conditionally render the Up or Down trend icon */}
                  {uploadPct >= 0 ? (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"></polyline>
                      <polyline points="16 7 22 7 22 13"></polyline>
                    </svg>
                  ) : (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="22 17 13.5 8.5 8.5 13.5 2 7"></polyline>
                      <polyline points="16 17 22 17 22 11"></polyline>
                    </svg>
                  )}
                  <span >
                    {uploadPct >= 0 ? "+" : "-"}{uploadPct}%
                  </span>
                </span>
              </div>
              <p className="!text-3xl font-bold text-gray-900">{currentUploads}</p>
              <p className="text-sm text-gray-500 mt-1">Total Uploads</p>
              <div className="mt-3 flex items-center gap-3">
                <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                  <div className="bg-[#008060] h-1.5 rounded-full" style={{ width: `${uploadBarWidth}%` }}></div>
                </div>
                <p className="text-xs text-gray-400 whitespace-nowrap w-24">vs {dateRangeLabel[dateRange]}</p>
              </div>
            </div>

            {/* Active Order Card */}
            <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-indigo-50 p-2 rounded-lg"><ActiveOrderIcon /></div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 text-xs font-semibold text-indigo-600">
                  {/* Render the appropriate SVG based on the value */}
                  {orderPct >= 0 ? (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"></polyline>
                      <polyline points="16 7 22 7 22 13"></polyline>
                    </svg>
                  ) : (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="22 17 13.5 8.5 8.5 13.5 2 7"></polyline>
                      <polyline points="16 17 22 17 22 11"></polyline>
                    </svg>
                  )}

                  {/* Render the percentage text */}
                  <span>
                    {orderPct >= 0 ? "+" : "-"}{orderPct}%
                  </span>
                </span>
              </div>
              <p className="!text-3xl font-bold text-gray-900">{currentActiveOrders}</p>
              <p className="text-sm text-gray-500 mt-1">Active Orders</p>
              <div className="mt-3 flex items-center gap-3">
                <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                  <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${orderBarWidth}%` }}></div>
                </div>
                <p className="text-xs text-gray-400 whitespace-nowrap w-24">vs {dateRangeLabel[dateRange]}</p>
              </div>
            </div>
          </div>

          {/* Product List */}
          <ProductTable uploadFields={uploadFields} onEdit={(field) => setEditingField(field)} onToggleEnable={handleToggleEnable} />

        </div>
      </div>
      {console.log("editingField:", editingField, "isOpen:", editingField !== null)}
      <UploadFieldModal uploadFields={uploadFields} products={products} isOpen={editingField !== null} onClose={() => setEditingField(null)} editingField={editingField} />
    </AppProvider>
  );
}