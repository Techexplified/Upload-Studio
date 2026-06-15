import { authenticate } from "../shopify.server";
import { requireOnboarded } from "../utils/auth.server";
import db from "../db.server";
import { useLoaderData, useNavigate, useFetcher, useRevalidator } from "react-router";
import { useState, useEffect } from "react";
import { AppProvider } from "@shopify/polaris";
import enTranslations from "@shopify/polaris/locales/en.json";
import esTranslations from "@shopify/polaris/locales/es.json";
import frTranslations from "@shopify/polaris/locales/fr.json";
import deTranslations from "@shopify/polaris/locales/de.json";
import "@shopify/polaris/build/esm/styles.css";
import { processShopifyOrders } from "../utils/processOrders.server";

const TRANSLATIONS = { en: enTranslations, es: esTranslations, fr: frTranslations, de: deTranslations };

export const loader = async ({ request, params }) => {
  const { session } = await authenticate.admin(request);
  const shop = session.shop;
  await requireOnboarded(request, shop);

  const url = new URL(request.url);
  const startDate = url.searchParams.get("start");
  const endDate = url.searchParams.get("end");

  const now = new Date();
  const start = startDate ? new Date(startDate) : new Date(now.getFullYear(), now.getMonth(), 1);
  const end = endDate ? new Date(endDate) : now;
  end.setHours(23, 59, 59, 999);

  const [uploadField, orders, merchantSettings] = await Promise.all([
    db.uploadField.findUnique({ where: { id: params.uploadFieldId } }),
    db.order.findMany({
      where: { shop, uploadFieldId: params.uploadFieldId, createdAt: { gte: start, lte: end } },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        customerName: true,
        customerEmail: true,
        fileType: true,
        amount: true,
        status: true,
        createdAt: true,
        shopifyOrderId: true,
      },
    }),
    db.merchantSettings.findUnique({ where: { shop } }),
  ]);

  return { uploadField, orders, installDate: merchantSettings?.createdAt, start: start.toISOString().split("T")[0], end: end.toISOString().split("T")[0], language: merchantSettings?.language || "en" };
};

export const action = async ({ request, params }) => {
  const { session, admin } = await authenticate.admin(request);
  const shop = session.shop;
  const formData = await request.formData();
  const intent = formData.get("intent");

  if (intent === "toggle_status") {
    const id = formData.get("id");
    const currentStatus = formData.get("status");
    await db.order.update({
      where: { id },
      data: { status: currentStatus === "PENDING" ? "COMPLETED" : "PENDING" },
    });
    return { success: true };
  }

  if (intent === "sync_orders") {
    await processShopifyOrders(admin, shop);
    return { success: true };
  }

  if (intent === "delete_order") {
    const id = formData.get("id");
    await db.order.delete({ where: { id } });
    return { success: true };
  }
};

// ─── Icons ────────────────────────────────────────────────────────────────────
const SearchIcon = () => <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2 text-gray-400" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>;
const DownloadIcon = () => <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" x2="12" y1="3" y2="15" /></svg>;
const ChevronLeft = () => <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg"><path d="M15 18l-6-6 6-6" /></svg>;
const ChevronRight = () => <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg"><path d="M9 18l6-6-6-6" /></svg>;
const EyeIcon = () => <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z" /><circle cx="12" cy="12" r="3" /></svg>;
const TrashIcon = () => <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4h6v2" /></svg>;

// ─── Helpers ──────────────────────────────────────────────────────────────────
function getAvatarColor(name) {
  const colors = ["bg-purple-400", "bg-blue-400", "bg-green-400", "bg-yellow-400", "bg-pink-400", "bg-indigo-400"];
  const index = (name?.charCodeAt(0) || 0) % colors.length;
  return colors[index];
}

function FileTypeBadge({ fileType }) {
  const ORDER = ["PNG", "JPG", "PDF"];
  const exts = fileType?.split("|").map(t => {
    const e = t.trim().split("/")[1]?.toUpperCase() || "FILE";
    return e === "JPEG" ? "JPG" : e;
  }) || ["FILE"];
  const unique = [...new Set(exts)];
  unique.sort((a, b) => {
    const ai = ORDER.indexOf(a), bi = ORDER.indexOf(b);
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  });
  const colorMap = { JPG: "bg-blue-50 text-blue-600", PNG: "bg-green-50 text-green-600", PDF: "bg-red-50 text-red-600" };

  return (
    <div className="flex flex-wrap gap-1 justify-center" style={{ maxWidth: "90px" }}>
      {unique.map(ext => (
        <span key={ext} className={`text-xs font-semibold px-2 py-0.5 rounded-md ${colorMap[ext] || "bg-gray-50 text-gray-600"}`}>{ext}</span>
      ))}
    </div>
  );
}

// ─── Calendar Picker ──────────────────────────────────────────────────────────
function CalendarPicker({ start, end, installDate, onChange }) {
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selecting, setSelecting] = useState(null);
  const [open, setOpen] = useState(false);

  const install = new Date(installDate);
  install.setHours(0, 0, 0, 0);
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  const isDisabled = (day) => {
    const d = new Date(viewYear, viewMonth, day); // already midnight
    const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    return d < install || d > todayMidnight;
  };

  const handleDayClick = (day) => {
    if (isDisabled(day)) return;
    const clicked = new Date(viewYear, viewMonth, day);
    if (!selecting) {
      setSelecting(clicked);
    } else {
      const s = selecting < clicked ? selecting : clicked;
      const e = selecting < clicked ? clicked : selecting;
      onChange(s, e);
      setSelecting(null);
      setOpen(false);
    }
  };

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };

  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  const formatDate = (d) => `${monthNames[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;

  return (
    <div className="relative">
      <button onClick={() => setOpen(o => !o)} className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2 bg-white text-sm text-gray-700 hover:bg-gray-50">
        📅 {formatDate(start)} — {formatDate(end)}
      </button>
      {open && (
        <div className="absolute right-0 top-10 bg-white border border-gray-200 rounded-xl shadow-xl z-50 p-4 w-72">
          <div className="flex items-center justify-between mb-3">
            <button onClick={prevMonth} className="p-1 hover:bg-gray-100 rounded-md"><ChevronLeft /></button>
            <span className="font-semibold text-sm">{monthNames[viewMonth]} {viewYear}</span>
            <button onClick={nextMonth} className="p-1 hover:bg-gray-100 rounded-md"><ChevronRight /></button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs text-gray-400 mb-1">
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(d => <span key={d}>{d}</span>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDay }).map((_, i) => <span key={i} />)}
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
              const d = new Date(viewYear, viewMonth, day);
              const isStart = start && d.toDateString() === start.toDateString();
              const isEnd = end && d.toDateString() === end.toDateString();
              const inRange = start && end && d >= start && d <= end;
              const isSelecting = selecting && new Date(viewYear, viewMonth, day).toDateString() === selecting.toDateString();
              const disabled = isDisabled(day);
              return (
                <button key={day} onClick={() => handleDayClick(day)} disabled={disabled}
                  className={`w-7 h-7 rounded-md text-xs font-medium
                    ${disabled ? "text-gray-400 cursor-not-allowed" : "hover:bg-gray-100 cursor-pointer"}
                    ${isStart || isEnd ? "bg-[#008060] text-white hover:bg-[#006e52]" : ""}
                    ${inRange && !isStart && !isEnd ? "bg-[#e6f2f0] text-[#008060]" : ""}
                    ${isSelecting ? "bg-[#008060] text-white" : ""}
                  `}
                >
                  {day}
                </button>

              );
            })}
          </div>
          {selecting && <p className="text-xs text-gray-400 text-center mt-2">Now select an end date</p>}
          <button
            onClick={() => {
              const s = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
              const e = new Date();
              onChange(s, e);
              setOpen(false);
            }}
            className="w-full mt-2 text-xs text-[#008060] hover:underline"
          >
            Reset to this month
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
const PAGE_SIZE = 5;

export default function OrdersPage() {
  const { uploadField, orders, installDate, start: initStart, end: initEnd, language } = useLoaderData();
  console.log("initEnd:", initEnd);
  const navigate = useNavigate();
  const statusFetcher = useFetcher();
  const syncFetcher = useFetcher();
  const deleteFetcher = useFetcher();

  //polls every 5 sec avoiding full page refresh
  const revalidator = useRevalidator();
  useEffect(() => {
    const interval = setInterval(() => revalidator.revalidate(), 5000);
    return () => clearInterval(interval);
  }, []);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [startDate, setStartDate] = useState(() => new Date(initStart + "T00:00:00"));
  const [endDate, setEndDate] = useState(() => new Date(initEnd + "T23:59:59"));

  const handleDateChange = (s, e) => {
    const endOfDay = new Date(e);
    endOfDay.setHours(23, 59, 59, 999);
    setStartDate(s);
    setEndDate(endOfDay);
    setPage(1);
    navigate(`/app/orders/${uploadField.id}?start=${s.toISOString()}&end=${endOfDay.toISOString()}`, { replace: true });
  };

  const filtered = orders.filter(o =>
    o.customerName?.toLowerCase().includes(search.toLowerCase()) ||
    o.customerEmail?.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const displayed = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleStatusToggle = (order) => {
    const fd = new FormData();
    fd.append("intent", "toggle_status");
    fd.append("id", order.id);
    fd.append("status", order.status);
    statusFetcher.submit(fd, { method: "post" });
  };

  const handleDownloadFiles = async (order) => {

    const res = await fetch(`/api/order-files/${order.id}`);
    const { fileUrl, fileType } = await res.json();

    const urls = fileUrl.split("|");
    const types = fileType ? order.fileType.split("|") : [];
    urls.forEach((url, i) => {
      const trimmedUrl = url.trim();
      const dataUri = trimmedUrl.includes(",") ? trimmedUrl.split(",")[1] : trimmedUrl;
      const mime = types[i]?.trim() || "application/octet-stream";
      const ext = mime.split("/")[1] || "file";

      const byteChars = atob(dataUri);
      const byteArray = new Uint8Array(byteChars.length);
      for (let j = 0; j < byteChars.length; j++) byteArray[j] = byteChars.charCodeAt(j);
      const blob = new Blob([byteArray], { type: mime });

      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `order-${order.id}-file-${i + 1}.${ext}`;
      a.click();
      URL.revokeObjectURL(blobUrl);
    });
  };

  const handleCSV = () => {
    const headers = ["ID", "Customer Name", "Email", "File Type", "Date", "Amount", "Status"];
    const rows = filtered.map((o, i) => [
      `#${i + 1}`,
      o.customerName || "",
      o.customerEmail || "",
      o.fileType || "",
      new Date(o.createdAt).toLocaleDateString(),
      o.amount || "",
      o.status,
    ]);
    const csv = [headers, ...rows].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${uploadField.name}-orders.csv`;
    a.click();
  };

  return (
    <AppProvider i18n={TRANSLATIONS[language]}>
      <div className="min-h-screen bg-[#f1f2f4]">
        <div className="max-w-5xl mx-auto px-4 py-8">

          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-xs text-gray-500 mb-1">
                <span className="cursor-pointer hover:underline font-bold text-[#008060]" onClick={() => navigate("/app/dashboard")}>Dashboard</span>
                {" > Orders"}
              </p>
              <h1 className="!text-2xl !font-extrabold text-gray-900">{uploadField?.name} Order List</h1>
              <p className="text-sm text-gray-500 mt-1">Track all customer upload orders, file submissions and fulfillment status.</p>
            </div>
            <CalendarPicker start={startDate} end={endDate} installDate={installDate} onChange={handleDateChange} />
          </div>

          {/* Table Card */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
            {/* Search + Download */}
            <div className="flex items-center justify-between px-5 py-4">
              <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-1.5 bg-gray-50">
                <SearchIcon />
                <input type="text" placeholder="Search orders or customers..." value={search}
                  onChange={e => { setSearch(e.target.value); setPage(1); }}
                  className="text-sm bg-transparent outline-none text-gray-700 w-52"
                />
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const fd = new FormData();
                    fd.append("intent", "sync_orders");
                    syncFetcher.submit(fd, { method: "post" });
                  }}
                  className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                  title="Sync missing orders from Shopify"
                >
                  {syncFetcher.state === "submitting" ? "Syncing..." : "↻ Sync Orders"}
                </button>
                <button onClick={handleCSV} className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                  <DownloadIcon /> CSV Download
                </button>
              </div>
            </div>

            {/* Column Headers */}
            <div className="grid grid-cols-[60px_1fr_120px_90px_70px_70px_80px_70px_60px] px-5 py-2 text-s text-gray-700 font-medium border-b border-gray-100">
              <span>ID</span>
              <span>Customer</span>
              <span className="text-center">Upload Type</span>
              <span>Order #</span>
              <span>Date</span>
              <span>Amount</span>
              <span className="text-center">Download</span>
              <span className="text-center">Status</span>
              <span className="text-center">Delete</span>
            </div>

            {/* Rows */}
            {displayed.length === 0 ? (
              <div className="py-12 text-center text-sm text-gray-400">No orders found.</div>
            ) : (
              displayed.map((order, index) => {
                const sno = (page - 1) * PAGE_SIZE + index + 1;
                const initial = order.customerName?.charAt(0)?.toUpperCase() || "?";
                const avatarColor = getAvatarColor(order.customerName);
                return (
                  <div key={order.id} className="grid grid-cols-[60px_1fr_120px_90px_70px_70px_80px_70px_60px] px-5 py-3.5 items-center border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <span className="text-sm text-gray-500">#{sno}</span>
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full ${avatarColor} flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}>
                        {initial}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{order.customerName || "—"}</p>
                        <p className="text-xs text-gray-400">{order.customerEmail || "—"}</p>
                      </div>
                    </div>
                    <div className="flex justify-center">
                      <FileTypeBadge fileType={order.fileType} />
                    </div>
                    <span className="text-sm text-gray-600 cursor-default" title={`#${order.shopifyOrderId}`}>
                      #{order.shopifyOrderId.slice(0, 5)}...
                    </span>
                    <span className="text-sm text-gray-600">{new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                    <span className="text-sm text-gray-600">₹{order.amount?.toFixed(2) || "—"}</span>
                    <div className="flex items-center justify-center gap-2">
                      <button onClick={() => handleDownloadFiles(order)} className="text-gray-400 hover:text-[#008060] transition-colors cursor-pointer">
                        <DownloadIcon />
                      </button>
                    </div>
                    <div className="flex justify-center items-center">
                      <input type="checkbox" checked={order.status === "COMPLETED"}
                        onChange={() => handleStatusToggle(order)}
                        className="w-4 h-4 accent-[#008060] cursor-pointer"
                      />
                    </div>
                    <div className="flex justify-center items-center">
                      <button
                        onClick={() => {
                          if (!confirm("Delete this order?")) return;
                          const fd = new FormData();
                          fd.append("intent", "delete_order");
                          fd.append("id", order.id);
                          deleteFetcher.submit(fd, { method: "post" })
                        }}
                        className="text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </div>
                );
              })
            )}

            {/* Footer */}
            <div className="flex items-center justify-between px-5 py-3">
              <p className="text-xs text-gray-400">Showing {displayed.length} of {filtered.length} orders</p>
              <div className="flex items-center gap-2">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                  className="p-1.5 rounded-md border border-gray-200 text-gray-500 disabled:opacity-30 hover:bg-gray-50">
                  <ChevronLeft />
                </button>
                {Array.from({ length: totalPages }, (_, i) => (
                  <button key={i} onClick={() => setPage(i + 1)}
                    className={`w-7 h-7 rounded-md text-xs font-medium ${page === i + 1 ? "bg-[#008060] text-white" : "border border-gray-200 text-gray-600 hover:bg-gray-50"}`}>
                    {i + 1}
                  </button>
                ))}
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                  className="p-1.5 rounded-md border border-gray-200 text-gray-500 disabled:opacity-30 hover:bg-gray-50">
                  <ChevronRight />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppProvider>
  );
}