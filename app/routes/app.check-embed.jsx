import { authenticate } from "../shopify.server";

export const loader = async ({ request }) => {
  const { admin } = await authenticate.admin(request);

  try {
    // Step 1: Get all themes and find the active one (role: MAIN)
    const themesRes = await admin.graphql(`
      query {
        themes(first: 10) {
          nodes { id role }
        }
      }
    `);
    const themesData = await themesRes.json();
    const themes = themesData?.data?.themes?.nodes || [];
    const mainTheme = themes.find(t => t.role === "MAIN");
    
    // If no active theme found, app can't be embedded
    if (!mainTheme) return { isEmbedded: false };

    // Step 2: Fetch settings_data.json from the active theme
    // This file stores all theme config including app embed status
    const fileRes = await admin.graphql(`
      query getThemeFile($id: ID!) {
        theme(id: $id) {
          files(filenames: ["config/settings_data.json"], first: 1) {
            nodes {
              body {
                # Union type — only get content if file is text
                ... on OnlineStoreThemeFileBodyText {
                  content
                }
              }
            }
          }
        }
      }
    `, { variables: { id: mainTheme.id } });

    const fileData = await fileRes.json();
    
    // Step 3: Extract and clean the file content
    // Shopify adds /* ... */ comments to settings_data.json which breaks JSON.parse
    const rawContent = fileData?.data?.theme?.files?.nodes?.[0]?.body?.content ?? "";
    const cleaned = rawContent.replace(/\/\*[\s\S]*?\*\//, "");
    const parsed = JSON.parse(cleaned);

    // Step 4: Check if our app embed block exists and is enabled
    // App embed blocks live in parsed.current.blocks
    const blocks = parsed?.current?.blocks || {};

    // Loop over all blocks, find ours by app handle, check it's not disabled
  console.log("blocks:", JSON.stringify(blocks));

    const isEmbedded = Object.values(blocks).some(
      (block) => block?.type?.includes("upload-studio") && block?.disabled !== true
    );

    return { isEmbedded };

  } catch (e) {
    console.error("Embed check error:", e);
    return { isEmbedded: false };
  }
};