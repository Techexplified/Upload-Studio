import { useEffect, useState } from "react";
import { useLoaderData, useSubmit, useActionData, useFetcher, redirect } from "react-router";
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
const PaletteIcon = () => <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#008559] fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor" stroke="none"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor" stroke="none"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor" stroke="none"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor" stroke="none"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.836-.437-1.124L12 18.312C11.594 17.844 11.5 17.188 11.5 16.5c0-1.125.875-2 2-2h2c4.418 0 8-3.582 8-8s-3.582-8-8-8z"/></svg>;
const SlidersIcon = () => <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#008559] fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg"><path d="M21 4H14M10 4H3M21 12H12M8 12H3M21 20H16M12 20H3M14 2V6M8 10V14M16 18V22" /></svg>;
const ThemeIcon = () => <svg viewBox="0 0 20 20" className="w-5 h-5 text-[#008060] fill-current" xmlns="http://www.w3.org/2000/svg"><path d="M18 4h-1v-1a1 1 0 0 0-1-1h-12a1 1 0 0 0-1 1v1h-1a1 1 0 0 0-1 1v2.586a1.986 1.986 0 0 0 .586 1.414l1.414 1.414v5.586a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5.586l1.414-1.414a1.986 1.986 0 0 0 .586-1.414v-2.586a1 1 0 0 0-1-1zm-14-1h12v1h-12v-1zm13 3.586l-1 1v5.414h-12v-5.414l-1-1v-1.586h14v1.586z"/></svg>;
const ExternalLinkIcon = () => <svg viewBox="0 0 20 20" className="w-4 h-4 fill-current" xmlns="http://www.w3.org/2000/svg"><path d="M13 3l-2.5 2.5 1.5 1.5 2.5-2.5v4.5h2v-8h-8v2h4.5zM15 15v-5h2v5c0 1.1-.9 2-2 2h-12c-1.1 0-2-.9-2-2v-12c0-1.1.9-2 2-2h5v2h-5v12h12z" /></svg>;
const RocketIcon = () => <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#008559] fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09zM12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2zM9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>;
const LayoutIcon = () => <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#008559] fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg"><rect width="18" height="7" x="3" y="3" rx="1"/><rect width="9" height="7" x="3" y="14" rx="1"/><rect width="5" height="7" x="16" y="14" rx="1"/></svg>;
// ─── Loader ───────────────────────────────────────────────────────────────────
export const loader = async ({ request }) => {
  const { session, admin } = await authenticate.admin(request);
  const shop = session.shop;

  const settings = await db.merchantSettings.findUnique({ where: { shop } });
  //if (settings?.isOnboarded) return redirect("/app/dashboard");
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
  const intent = formData.get("intent");
  if (intent === "finish_setup") {
    await db.merchantSettings.upsert({
      where: { shop },
      update: { isOnboarded: true },
      create: { shop, isOnboarded: true },
    });
    return redirect("/app/dashboard");
  }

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
        <div className="text-[#008060]"><PaletteIcon /></div>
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
        <Button variant="primary" url={editorUrl} target="_blank" fullWidth icon={<LayoutIcon />}>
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
function Step2Configure({ email: initEmail, language, setLanguage, onPrev, onNext }) {
  const [email, setEmail] = useState(initEmail || "");
  const [emailError, setEmailError] = useState("");
  const submit = useSubmit();
  const actionData = useActionData();

  const handleNext = () => {
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError("Please enter a valid email address.");
      return;
    }
    setEmailError("");
    const fd = new FormData();
    fd.append("email", email);
    fd.append("language", language);
    submit(fd, { method: "post" });
    onNext();
  };

  return (
    <BlockStack gap="400">
      <div className="flex items-center gap-2">
        <div className="text-[#008060]"><SlidersIcon /></div>
        <Text as="h2" variant="headingMd">Your Preferences</Text>
      </div>
      <Text as="p">Help us personalize your experience with a few quick details.</Text>
      {actionData?.error && <Banner tone="critical">{actionData.error}</Banner>}
      <TextField
        label={<div className="flex items-center gap-2"><span>Email Address</span><span className="bg-[#fff5ea] text-[#8a6116] text-[10px] px-1.5 py-0.5 rounded font-semibold uppercase">Required</span></div>}
        type="email" value={email} onChange={setEmail} placeholder="your@email.com"
        error={emailError} helpText="Used for support communication and app updates." autoComplete="email"
      />
      <Select label="App Language" options={LANGUAGES} value={language} onChange={setLanguage} helpText="Preferred language for app interface and notifications." />
      <InlineStack align="space-between">
        <Button onClick={onPrev}>← Previous</Button>
        <Button variant="primary" onClick={handleNext}>Next Step</Button>
      </InlineStack>
    </BlockStack>
  );
}

// Step 3
function Step3Launch({shop, onPrev}){
  const storeUrl = shop?.replace(".myshopify.com", "");
  const editorUrl = `https://admin.shopify.com/store/${storeUrl}/themes/current/editor?template=product`;

const submit = useSubmit();
  const handleFinish = () => {
    const fd = new FormData();
    fd.append("intent", "finish_setup");
    submit(fd, { method: "post" });
  };

  return(
    <BlockStack gap="400">
      <div className="flex items-center gap-2">
        <div className="text-[#008060]"><RocketIcon /></div>
        <Text as="h2" variant="headingMd">Add App Block to Theme</Text>
      </div>
      <Text as="p">Open the theme editor to place the app block anywhere on your storefront</Text>

      {/* Browser mockup */}
      <div className="bg-[#f4f6f8] rounded-x1 p-5 flex flex-col gap-4 border border-gray-100">
        <div className="bg-white rounded-lg p-6 flex flex-col items-center justify-center gap-2 border border-gray-100 shadow-sm">
          <div className="bg-[#e6f2f0] p-3 rounded-md"><LayoutIcon /></div>
          <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">App block preview</p>
        </div>
      </div>

      {/*Open Theme Editor Button*/}
      <Button variant="primary" url={editorUrl} target="_blank" fullWidth icon={<ExternalLinkIcon />}>
          Open Theme Editor
      </Button>

      {/*Tip Box*/}
      <div className="bg-[#fff9e6] p-3 rounded-lg border border-[#fbe5a7]">
        <p className="text-xs text-[#8a6116]">💡 <strong>Tip:</strong> Look for "App Blocks" in the sidebar of the theme editor.</p>
      </div>

      {/* Bottom Buttons */}
      <InlineStack align="space-between">
          <Button onClick={onPrev}>Previous</Button>
          <Button variant="primary" onClick={handleFinish}>Finish Setup</Button>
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
            <BlockStack gap="200">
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
                {step === 2 && <Step2Configure email={email} language={language} setLanguage={setLanguage} onNext={()=>setStep(3)} onPrev={() => setStep(1)} />}
                {step === 3 && <Step3Launch shop={shop} onPrev={() => setStep(2)}/>}
              </div>
            </BlockStack>
          </Card>
        </div>
      </div>
    </AppProvider>
  );
}

export const headers = (headersArgs) => boundary.headers(headersArgs);