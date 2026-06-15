import { render } from "preact";
import { useState, useEffect } from "preact/hooks";

export default async () => {
  render(<Extension />, document.body);
};

function Extension() {
  const [fileNames, setFileNames] = useState(/** @type {string[]} */ ([]));

  useEffect(() => {
    const attributes = shopify.attributes.value;
    const uploadId = attributes?.find(a => a.key === "_upload_id")?.value;
    if (!uploadId) return;

    const ids = uploadId.split(",").map(id => id.trim());
    const shop = shopify.shop.myshopifyDomain;

    Promise.all(
      ids.map(id =>
        fetch(`https://${shop}/apps/upload-studio/api/proxy?upload_id=${id}`)
          .then(r => r.json())
          .then(d => d.fileName || "Unknown file")
          .catch(() => "Unknown file")
      )
    ).then(names => setFileNames(names));
  }, []);

  if (fileNames.length === 0) return null;

  return (
    <s-banner heading="Your Uploaded Files">
      <s-stack gap="base">
        {fileNames.map((name, i) => (
          <s-text key={i}>📎 {name}</s-text>
        ))}
      </s-stack>
    </s-banner>
  );
}