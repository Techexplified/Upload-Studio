import { authenticate } from "../shopify.server";
import { requireOnboarded } from "../utils/auth.server";
import { AppProvider, Page, Card, BlockStack, Text } from "@shopify/polaris";
import enTranslations from "@shopify/polaris/locales/en.json";
import "@shopify/polaris/build/esm/styles.css";

export const loader = async ({ request }) => {
  const { session } = await authenticate.admin(request);
  const shop = session.shop;
  
  await requireOnboarded(shop);
  
  return { shop };
};

export default function Dashboard() {
  return (
    <AppProvider i18n={enTranslations}>
      <Page title="Dashboard">
        <Card>
          <BlockStack gap="400">
            <Text as="h2" variant="headingMd">Welcome back! 👋</Text>
            <Text as="p" tone="subdued">Your dashboard is being built. Check back soon.</Text>
          </BlockStack>
        </Card>
      </Page>
    </AppProvider>
  );
}