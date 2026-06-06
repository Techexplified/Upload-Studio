import { useState, useEffect } from "react";
import { useLoaderData, useRevalidator } from "react-router";
import { authenticate } from "../shopify.server";
import {requireOnboarded} from "../utils/auth.server";
import {AppProvider, Card, Button, BlockStack, Text} from "@shopify/polaris";
import enTranslations from "@shopify/polaris/locales/en.json";
import "@shopify/polaris/build/esm/styles.css";


const RefreshIcon = () => <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#0f172a] fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>;
const TotalUploadIcon = () => <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#00c48c] fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M12 12v9"/><path d="m16 16-4-4-4 4"/></svg>;
const ActiveOrderIcon = () => <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#6366f1] fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>;
const StorageUsedIcon = () => <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#0ea5e9] fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg"><line x1="22" x2="2" y1="12" y2="12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/><line x1="6" x2="6.01" y1="16" y2="16"/><line x1="10" x2="10.01" y1="16" y2="16"/></svg>;


export const loader = async ({request}) => {
  // session consists of store info and admin consists of shopify api client
  const {session, admin} = await authenticate.admin(request);
  const shop = session.shop //shop details

  await requireOnboarded(shop);

  const res = await admin.graphql(`
      query{
        shop{
          name
          email
          myshopifyDomain
          contactEmail
        }
      }
    `);

    const data = await res.json();
    const shopData = data?.data?.shop;

    return {shop , shopData};

};

export default function Dashboard(){

  const {shopData} = useLoaderData();
  const { revalidate } = useRevalidator();
  const [dateRange, setDateRange] = useState("30");

  const ownerInitial = shopData?.name?.charAt(0).toUpperCase() || "M";
  const greeting = shopData?.name || "Merchant";

  const dateRangeLabel = {
  "7": "last 7 days",
  "30": "last month",
  "90": "last 3 months",
  "180": "last 6 months",
  "365": "last year"
};

  return(
    <AppProvider i18n={enTranslations}>
      <div className="min-h-screen bg-[#f1f2f4]">

        {/*Navbar */}
        <div className="border-b border-gray-200 px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="/upload_studio_logo.png" alt="Upload Studio" className="w-7 h-7 rounded-md" />
            <span className="font-semibold text-[15px]">Upload Studio</span>
          </div>
          <div className="w-8 h-8 bg-[#008060] rounded-full flex items-center justify-center text-white font-bold text-sm">
            {ownerInitial}
          </div>
      
    </div>

      {/*Main Content */}
      <div className="max-w-7xl mx-auto px-2 py-8">

        {/*Header Section */}
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-8">

            {/* Left Greeting */}
            <div className="flex flex-col gap-1">
              <p className="text-xs text-gray-500 mb-1">Dashboard</p>
              <h1 style={{ fontSize: "24px", fontWeight: "700" }} className="text-gray-900">Welcome back, {greeting} 👋</h1>
              <p className="text-sm text-gray-500 mt-1">Here's what's happening with your Upload studio today</p>
            </div>

            {/*Right Action */}
            <div className="flex flex-wrap items-center gap-3">

              {/* Date Range Dropdown */}
              <select
              value = {dateRange}
              onChange={(e)=>setDateRange(e.target.value)}
              className="text-sm border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700 cursor-pointer"
              >
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 3 months</option>
                <option value="180">Last 6 months</option>
                <option value="365">Last 1 year</option>
              </select>

              {/* Refresh Button */}
              <button
              onClick={revalidate}
              className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700 flex items-center gap-2 hover:bg-gray-50"
              >
                <RefreshIcon /> Refresh
              </button>

              {/* New Upload Field Button */}
              <button className="text-sm bg-[#008060] text-white rounded-lg px-4 py-2 font-medium flex items-center gap-2 hover:bg-[#006e52] ">
                  + New Upload Field
              </button>
            </div>
        </div>

        {/* State Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-8">

           {/* Total Uploads */}
            <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-[#e6f2f0] p-2 rounded-lg">
                    <TotalUploadIcon />
                </div>
                <span className="text-[#008060] text-xs font-semibold">---</span>
              </div>
                  <p className="text-2xl font-bold text-gray-900">--</p>
                  <p className="text-sm text-gray-500 mt-1">Total Uploads</p>
              <div className="mt-3 flex items-center gap-3">
                <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                  <div className="bg-[#008060] h-1.5 rounded-full w-[60%]"></div>
                </div>
                <p className="text-xs text-gray-400 whitespace-nowrap w-24">vs {dateRangeLabel[dateRange]}</p>
              </div>
            </div>

            {/* Active Orders*/}
            <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-[#e6f2f0] p-2 rounded-lg">
                    <ActiveOrderIcon />
                </div>
                <span className="text-[#008060] text-xs font-semibold">---</span>
              </div>
                  <p className="text-2xl font-bold text-gray-900">--</p>
                  <p className="text-sm text-gray-500 mt-1">Active Orders</p>
              <div className="mt-3 flex items-center gap-3">
                <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                  <div className="bg-[#008060] h-1.5 rounded-full w-[60%]"></div>
                </div>
                <p className="text-xs text-gray-400 whitespace-nowrap w-24">vs {dateRangeLabel[dateRange]}</p>
              </div>
            </div>

          {/* Storage Used */}
            <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-[#e6f2f0] p-2 rounded-lg">
                    <StorageUsedIcon />
                </div>
                <span className="text-[#008060] text-xs font-semibold">---</span>
              </div>
                  <p className="text-2xl font-bold text-gray-900">--</p>
                  <p className="text-sm text-gray-500 mt-1">Storage Used</p>
              <div className="mt-3 flex items-center gap-3">
                <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                  <div className="bg-[#008060] h-1.5 rounded-full w-[60%]"></div>
                </div>
                <p className="text-xs text-gray-400 whitespace-nowrap w-24">vs ---</p>
              </div>
            </div>

        </div>
      </div>
      </div>
    </AppProvider>
  )
}