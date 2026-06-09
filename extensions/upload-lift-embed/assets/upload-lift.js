(async () => {
  const { shop, productId, appUrl } = window.__uploadStudio || {};
  if (!shop || !productId || !appUrl) return;

  const res = await fetch(`${appUrl}/api/upload-fields?shop=${shop}&productId=${productId}`);
  const data = await res.json();

  if (!data.found) return;

  const config = data.config;

  //SVGs
  const UploadIcon = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#008559" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>`;

  // Find Add to Cart button
  const addToCartBtn = document.querySelector('[name="add"]');
  if (!addToCartBtn) return;

  // Create widget container
  const widget = document.createElement("div");
  widget.id = "upload-studio-widget";
  widget.innerHTML = `
    <div style="margin: 16px 0; font-family: inherit;">
      <button id="us-upload-btn" style="
        width: 100%;
        background: #008060;
        color: white;
        border: none;
        border-radius: 8px;
        padding: 12px 20px;
        font-size: 15px;
        font-weight: 600;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
      ">
          ${config.buttonName || "Upload File"} +
      </button>
      ${config.instructions ? `<p style="font-size: 13px; color: #637381; margin: 8px 0 4px 2px;">${config.instructions}</p>` : ""}
      <div id="us-file-placeholder" style="
        margin-top: 8px;
        border: 1px solid #e0e0e0;
        border-radius: 8px;
        padding: 10px 14px;
        font-size: 13px;
        color: #aaa;
        display: flex;
        align-items: center;
        gap: 8px;
      ">📎 No file selected yet</div>
    </div>
  `;

  // Insert widget before Add to Cart
  addToCartBtn.parentElement.insertBefore(widget, addToCartBtn);

  // Create modal
  const modal = document.createElement("div");
  modal.id = "us-modal";
  modal.style.cssText = `
    display: none;
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.4);
    z-index: 9999;
    align-items: center;
    justify-content: center;
  `;
  modal.innerHTML = `
    <div style="
      background: white;
      border-radius: 16px;
      padding: 24px;
      width: 90%;
      max-width: 420px;
      font-family: inherit;
    ">
      <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 16px;">
        <div style="background: #e6f2f0; padding: 10px; border-radius: 10px; font-size: 20px;">${UploadIcon}</div>
        <div>
          <div style="font-weight: 700; font-size: 16px;">Upload Your Design</div>
          <div style="font-size: 12px; color: #637381;">${config.fileTypes} — up to ${config.maxFileSize}MB</div>
        </div>
      </div>

      <div id="us-dropzone" style="
        border: 2px dashed #008060;
        border-radius: 12px;
        padding: 40px 20px;
        text-align: center;
        cursor: pointer;
        margin-bottom: 16px;
      ">
        <div style="font-size: 32px; margin-bottom: 8px;">☁️</div>
        <div style="font-weight: 700; font-size: 16px;">Drag or Drop!</div>
        <div style="font-size: 13px; color: #637381; margin-top: 4px;">Drag your image file anywhere in this box</div>
      </div>

      <input type="file" id="us-file-input" style="display:none" accept=".jpg,.jpeg,.png,.pdf"/>

      <button id="us-choose-btn" style="
        width: 100%;
        background: #008060;
        color: white;
        border: none;
        border-radius: 8px;
        padding: 12px;
        font-size: 15px;
        font-weight: 600;
        cursor: pointer;
        margin-bottom: 12px;
      ">📁 Choose from Device</button>

      <div style="text-align: center;">
        <span id="us-cancel" style="font-size: 13px; color: #637381; cursor: pointer;">✕ Cancel</span>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  // Open modal
  document.getElementById("us-upload-btn").addEventListener("click", () => {
    modal.style.display = "flex";
  });

  // Close modal
  document.getElementById("us-cancel").addEventListener("click", () => {
    modal.style.display = "none";
  });

  // Choose from device
  document.getElementById("us-choose-btn").addEventListener("click", () => {
    document.getElementById("us-file-input").click();
  });

  // File selected
  document.getElementById("us-file-input").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    modal.style.display = "none";
    handleFileSelected(file);
  });

  // Drag and drop
  const dropzone = document.getElementById("us-dropzone");
  dropzone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropzone.style.background = "#f0faf5";
  });
  dropzone.addEventListener("dragleave", () => {
    dropzone.style.background = "transparent";
  });
  dropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (!file) return;
    modal.style.display = "none";
    handleFileSelected(file);
  });

  function handleFileSelected(file) {
    const placeholder = document.getElementById("us-file-placeholder");
    placeholder.innerHTML = `
      <span style="font-size: 13px; color: #008060; font-weight: 600;">✓ ${file.name}</span>
      <span style="font-size: 12px; color: #637381; margin-left: 8px;">${(file.size / 1024 / 1024).toFixed(2)} MB</span>
    `;
    if (config.condition === "YES") {
      addToCartBtn.disabled = false;
      addToCartBtn.style.opacity = "1";
    }
  }


  // Disable Add to Cart if condition is YES
  if (config.condition === "YES") {
    addToCartBtn.disabled = true;
    addToCartBtn.style.opacity = "0.4";
  }

})();