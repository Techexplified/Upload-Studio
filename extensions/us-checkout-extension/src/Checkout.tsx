import {
  reactExtension,
  useAttributeValues,
  useApi,
  Banner,
  BlockStack,
  Text,
} from "@shopify/ui-extensions-react/checkout";
import { useState, useEffect } from "react";

export default reactExtension("purchase.checkout.block.render", () => <Extension />);

function Extension() {
  const [fileNames, setFileNames] = useState<string[]>([]);
  const { shop } = useApi();
  const [uploadId] = useAttributeValues(["_upload_id"]);

  useEffect(() => {
    if (!uploadId) return;

    const ids = uploadId.split(",").map((id: string) => id.trim());
    const shopDomain = shop.myshopifyDomain;

    Promise.all(
      ids.map((id: string) =>
        fetch(`https://${shopDomain}/apps/upload-studio/api/proxy?upload_id=${id}`)
          .then(r => r.json())
          .then((d: any) => d.fileName || "Unknown file")
          .catch(() => "Unknown file")
      )
    ).then((names: string[]) => setFileNames(names));
  }, [uploadId]);

  if (fileNames.length === 0) return null;

  return (
    <Banner title="Your Uploaded Files">
      <BlockStack>
        {fileNames.map((name, i) => (
          <Text key={i}>📎 {name}</Text>
        ))}
      </BlockStack>
    </Banner>
  );
}