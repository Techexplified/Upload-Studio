import { useEffect, useState } from "react";
import { useLoaderData, useSubmit, useActionData, useFetcher } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";

import enTranslations from "@shopify/polaris/locales/en.json";
import esTranslations from "@shopify/polaris/locales/es.json";
import frTranslations from "@shopify/polaris/locales/fr.json";
import deTranslations from "@shopify/polaris/locales/de.json";

import { AppProvider, Card, BlockStack, InlineStack, Text, Button, TextField, Select, Banner } from "@shopify/polaris";
import "@shopify/polaris/build/esm/styles.css";
import { authenticate } from "../shopify.server";
import db from "../db.server";

// ─── Icons ────────────────────────────────────────────────────────────────────
const LightningIcon = () => <svg viewBox="0 0 20 20" className="w-3 h-3 text-[#ff7b00] fill-current" xmlns="http://www.w3.org/2000/svg"><path d="M11.667 1.667l-8.334 10h5v6.666l8.334-10h-5z" /></svg>;
const WandIcon = () => <svg viewBox="0 0 20 20" className="w-4 h-4 fill-current" xmlns="http://www.w3.org/2000/svg"><path d="M6.91 10.537l-2.88 1.135 1.135-2.88-3.922-3.923a1.5 1.5 0 0 1 2.121-2.121l3.923 3.922 2.88-1.135-1.135 2.88 3.922 3.923a1.5 1.5 0 0 1-2.121 2.121l-3.923-3.922zM15.5 3a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm-2.5 5.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm5.5-1.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z"/></svg>;
const ThemeIcon = () => <svg viewBox="0 0 20 20" className="w-5 h-5 text-[#008060] fill-current" xmlns="http://www.w3.org/2000/svg"><path d="M18 4h-1v-1a1 1 0 0 0-1-1h-12a1 1 0 0 0-1 1v1h-1a1 1 0 0 0-1 1v2.586a1.986 1.986 0 0 0 .586 1.414l1.414 1.414v5.586a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5.586l1.414-1.414a1.986 1.986 0 0 0 .586-1.414v-2.586a1 1 0 0 0-1-1zm-14-1h12v1h-12v-1zm13 3.586l-1 1v5.414h-12v-5.414l-1-1v-1.586h14v1.586z"/></svg>;
const SettingsIcon = () => <svg viewBox="0 0 20 20" className="w-4 h-4 text-[#008060] fill-current" xmlns="http://www.w3.org/2000/svg"><path d="M10 2a2 2 0 0 0-2 2v1.163a5.98 5.98 0 0 0-2.316 1.33l-1.026-.593a2 2 0 1 0-2 3.464l1.025.593a5.973 5.973 0 0 0 0 2.661l-1.025.592a2 2 0 1 0 2 3.464l1.026-.592a5.98 5.98 0 0 0 2.316 1.329v1.163a2 2 0 1 0 4 0v-1.163a5.98 5.98 0 0 0 2.316-1.33l1.026.593a2 2 0 1 0 2-3.464l-1.025-.593a5.973 5.973 0 0 0 0-2.661l1.025-.592a2 2 0 1 0-2-3.464l-1.026.592a5.98 5.98 0 0 0-2.316-1.329v-1.163a2 2 0 0 0-2-2zm0 10a2 2 0 1 1 0-4 2 2 0 0 1 0 4z"/></svg>;

// ─── Loader ───────────────────────────────────────────────────────────────────
export const loader = async ({ request }) => {
  const { session, admin } = await authenticate.admin(request);
  const shop = session.shop;

  const settings = await db.merchantSettings.findUnique({ where: { shop } });

  let activeTheme = null;
  try {
    const res = await admin.graphql(`
                    query {
                      themes(first: 10, roles: [MAIN]) {
                        nodes {
                          id
                          name
                          role
                        }
                      }
                    }
                  `);
    const data = await res.json();
    const themes = data?.data?.themes?.nodes || [];
    activeTheme = themes.find((t) => t.role === "MAIN") || themes[0] || null;
  } catch (e) {
    console.error("Theme fetch error:", e);
  }

  return { shop, email: settings?.email || "", language: settings?.language || "en", activeTheme };
};

// ─── Action ───────────────────────────────────────────────────────────────────
export const action = async ({ request }) => {
  const { session } = await authenticate.admin(request);
  const shop = session.shop;
  const formData = await request.formData();

  const email = formData.get("email");
  const language = formData.get("language");

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return { success: false, error: "Invalid email format" };

  await db.merchantSettings.upsert({
    where: { shop }, update: { email, language }, create: { shop, email, language, isOnboarded: false },
  });

  return { success: true };
};

// ─── Constants ────────────────────────────────────────────────────────────────
const LANGUAGES = [
  { value: "en", label: "English (Default)" },
  { value: "es", label: "Spanish - Español" },
  { value: "fr", label: "French - Français" },
  { value: "de", label: "German - Deutsch" },
];

const TRANSLATIONS = { en: enTranslations, es: esTranslations, fr: frTranslations, de: deTranslations };

// ─── Stepper ──────────────────────────────────────────────────────────────────
function CustomStepper({ currentStep }) {
  const steps = ["Theme", "Configure", "Launch"];
  return (
    <div className="flex items-center justify-center w-full max-w-[320px] mx-auto mb-10 mt-4">
      {steps.map((label, index) => {
        const stepNum = index + 1;
        const isCompleted = currentStep > stepNum;
        const isActive = currentStep === stepNum;
        const isLast = index === steps.length - 1;
        return (
          <>
            <div key={label} className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-colors duration-300 ${isCompleted ? "bg-[#008060] border-2 border-[#008060] text-white" : isActive ? "bg-white border-[2.5px] border-[#008060] text-[#008060]" : "bg-white border-2 border-[#dfe3e8] text-[#919eab]"}`}>
                {isCompleted ? "✓" : stepNum}
              </div>
              <div className={`mt-2 text-xs ${isActive ? "text-[#212b36] font-bold" : "text-[#637381]"}`}>{label}</div>
            </div>
            {!isLast && (
              <div className={`h-[2px] w-16 mb-4 mx-2 ${isCompleted ? "bg-[#008060]" : "bg-[#dfe3e8]"}`} />
            )}
          </>
        );
      })}
    </div>
  );
}

// ─── Step 1 ───────────────────────────────────────────────────────────────────
function Step1Theme({ activeTheme, shop, onNext }) {
  const fetcher = useFetcher();

  const storeUrl = shop?.replace(".myshopify.com", "");
  const themeId = activeTheme?.id?.replace("gid://shopify/OnlineStoreTheme/", "");
  console.log("storeUrl:", storeUrl);
  console.log("themeId:", themeId);
  console.log("activeTheme:", activeTheme);
  const editorUrl = `https://admin.shopify.com/store/${storeUrl}/themes/${themeId}/editor`;

  // POLL every 5 seconds
  useEffect(()=>{

    //check immediatly on load
    fetcher.load("/app/check-embed");

    const interval = setInterval(()=>{
      fetcher.load("/app/check-embed");
    }, 5000);
    
    return () => clearInterval(interval);
  },[]);

    const isEmbedded = fetcher.data?.isEmbedded === true;

  return (
    <BlockStack gap="400">
      <div className="flex items-center gap-2">
        <div className="text-[#008060]"><WandIcon /></div>
        <Text as="h2" variant="headingMd">Themes</Text>
      </div>
      <Text as="p">Activate your app in the Shopify theme editor to display it on your storefront.</Text>
      <div className="bg-[#f4f6f8] rounded-xl p-5 flex flex-col gap-4 border border-gray-100">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-[#e6f2f0] p-2 rounded-md"><ThemeIcon /></div>
            <div>
              <p className="font-medium text-[14px] text-gray-900">{activeTheme?.name || "Dawn (Active Theme)"}</p>
              <p className="text-[13px] text-gray-500 mt-0.5">Your current Shopify theme</p>
            </div>
          </div>
          <span className="bg-[#e6f2f0] text-[#008060] text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider">Active</span>
        </div>
        <Button variant="primary" url={editorUrl} target="_blank" fullWidth icon={<WandIcon />}>
          Enable App in Editor
        </Button>
      </div>
        <InlineStack align="end">
          <div style={{ opacity: isEmbedded ? 1 : 0.4 }}>
          <Button variant="primary" onClick={onNext} disabled={!isEmbedded}> Next Step</Button>
        </div>
        </InlineStack>
    </BlockStack>
  );
}

// ─── Step 2 ───────────────────────────────────────────────────────────────────
function Step2Configure({ email: initEmail, language, setLanguage, onPrev }) {
  const [email, setEmail] = useState(initEmail || "");
  const [emailError, setEmailError] = useState("");
  const submit = useSubmit();
  const actionData = useActionData();

  const handleSave = () => {
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError("Please enter a valid email address.");
      return;
    }
    setEmailError("");
    const fd = new FormData();
    fd.append("email", email);
    fd.append("language", language);
    submit(fd, { method: "post" });
  };

  return (
    <BlockStack gap="400">
      <div className="flex items-center gap-2">
        <div className="text-[#008060]"><SettingsIcon /></div>
        <Text as="h2" variant="headingMd">Your Preferences</Text>
      </div>
      <Text as="p">Help us personalize your experience with a few quick details.</Text>
      {actionData?.error && <Banner tone="critical">{actionData.error}</Banner>}
      {actionData?.success && <Banner tone="success">Preferences saved!</Banner>}
      <TextField
        label={<div className="flex items-center gap-2"><span>Email Address</span><span className="bg-[#fff5ea] text-[#8a6116] text-[10px] px-1.5 py-0.5 rounded font-semibold uppercase">Required</span></div>}
        type="email" value={email} onChange={setEmail} placeholder="your@email.com"
        error={emailError} helpText="Used for support communication and app updates." autoComplete="email"
      />
      <Select label="App Language" options={LANGUAGES} value={language} onChange={setLanguage} helpText="Preferred language for app interface and notifications." />
      <InlineStack align="space-between">
        <Button onClick={onPrev}>← Previous</Button>
        <Button variant="primary" onClick={handleSave}>Save Preferences</Button>
      </InlineStack>
    </BlockStack>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function OnboardingIndex() {
  const data = useLoaderData();
  const [step, setStep] = useState(1);
  const [language, setLanguage] = useState(data?.language || "en");

  if (!data) return null;
  const { shop, email, activeTheme } = data;

  return (
    <AppProvider i18n={TRANSLATIONS[language]}>
      <div className="[&_.Polaris-Button--variantPrimary]:!bg-[#008060] [&_.Polaris-Button--variantPrimary]:!text-white hover:[&_.Polaris-Button--variantPrimary]:!bg-[#006e52]">
        <div className="max-w-[440px] mx-auto py-12">
          <Card padding="500">
            <BlockStack gap="600">
              <BlockStack gap="200">
                <div className="flex justify-center mb-2">
                  <div className="flex items-center gap-1.5 bg-[#f0f9f6] text-[#008060] font-bold text-[10px] uppercase tracking-[0.15em] px-3 py-1.5 rounded-full">
                    <LightningIcon /> QUICK SETUP
                  </div>
                </div>
                <div className="text-center">
                  <Text as="h1" variant="headingXl">Welcome aboard! 🎉</Text>
                  <div className="mt-2"><Text as="p" tone="subdued">Let's get your app up and running in just a few steps.</Text></div>
                </div>
              </BlockStack>
              <CustomStepper currentStep={step} />
              <div className="pt-2 border-t border-gray-100 mt-2">
                {step === 1 && <Step1Theme activeTheme={activeTheme} shop={shop} onNext={() => setStep(2)} />}
                {step === 2 && <Step2Configure email={email} language={language} setLanguage={setLanguage} onPrev={() => setStep(1)} />}
              </div>
            </BlockStack>
          </Card>
        </div>
      </div>
    </AppProvider>
  );
}

export const headers = (headersArgs) => boundary.headers(headersArgs);