(async () => {
  const { shop, productId, appUrl, buttonColor, buttonTextColor } = window.__uploadStudio || {};
  if (!shop || !productId || !appUrl) return;

  const targetUrl = new URL('/api/upload-fields', appUrl);
  targetUrl.searchParams.append('shop', shop);
  targetUrl.searchParams.append('productId', productId);
  console.log("fetch URL:", targetUrl.href);
  const res = await fetch(targetUrl.href);
  const data = await res.json();

  if (!data.found) return;

  const config = data.config;

  // Dynamic Themes for button
  const btnBg = `var(--color-button, #008060)`;
  const btnText = `var(--color-button-text, #ffffff)`;

  //SVGs
  const UploadIcon = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#008559" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>`;
  const CloudUploadIcon = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#008559" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M12 12v9"/><path d="m16 16-4-4-4 4"/></svg>`;
  const CropIcon = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#008559" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg"><path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/></svg>`;
  const RotateIcon = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#008559" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>`;
  const RemoveBgIcon = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#008559" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg"><path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72Z"/><path d="m14 7 3 3"/><path d="M5 6v4"/><path d="M19 14v4"/><path d="M10 2v2"/><path d="M7 8H3"/><path d="M21 16h-4"/><path d="M11 3H9"/></svg>`;
  const FolderIcon = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg"><path d="m6 14 1.45-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.55 6a2 2 0 0 1-1.94 1.5H4a2 2 0 0 1-2-2V5c0-1.1.9-2 2-2h3.93a2 2 0 0 1 1.66.9l.82 1.2a2 2 0 0 0 1.66.9H18a2 2 0 0 1 2 2v2"/></svg>`;
  const EditPhotoIcon = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg"><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7"/><line x1="16" x2="22" y1="5" y2="5"/><line x1="19" x2="19" y1="2" y2="8"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>`;
  const photoicon = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#008060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>`;

  // Find Add to Cart button
  const addToCartBtn = document.querySelector('[name="add"]');
  if (!addToCartBtn) return;


  function toggleBuyNowVisibility() {
    document.querySelectorAll('.shopify-payment-button').forEach(el => {
      el.style.display = uploadedFiles.length > 0 ? 'none' : '';
    });
  }

  // Create widget container
  const widget = document.createElement("div");
  widget.id = "upload-studio-widget";
  widget.innerHTML = `
    <div style="margin: 16px 0; font-family: inherit;">
      <button id="us-upload-btn" type="button" style="
        width: 100%;
        background: ${btnBg};
        color: ${btnText};
        border: 1px solid black;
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
          ${config.buttonName || "Upload Your Image"}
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
          <div style="font-size: 12px; color: #637381;">${config.fileTypes} — up to ${config.maxFileSize}MB — max ${config.maxNoOfFiles} file${config.maxNoOfFiles > 1 ? 's' : ''}</div>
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
        <div style="font-size: 32px; margin-bottom: 8px;">${CloudUploadIcon}</div>
        <div style="font-weight: 700; font-size: 16px;">Drag or Drop!</div>
        <div style="font-size: 13px; color: #637381; margin-top: 4px;">Drag your image file anywhere in this box</div>
      </div>

      <input type="file" id="us-file-input" style="display:none"/>

      <button id="us-choose-btn" style="
        width: 100%;
        background: #008060;
        color: #ffffff;
        border: none;
        border-radius: 8px;
        padding: 12px;
        font-size: 15px;
        font-weight: 600;
        cursor: pointer;
        margin-bottom: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
      ">${FolderIcon} Choose from Device</button>

      <div style="text-align: center;">
        <span id="us-cancel" style="font-size: 13px; color: #637381; cursor: pointer;">✕ Cancel</span>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  if (config.maxNoOfFiles > 1) {
    document.getElementById("us-file-input").setAttribute("multiple", "true");
  }
  // Open modal
  document.getElementById("us-upload-btn").addEventListener("click", () => {
    modal.style.display = "flex";
  });

  // Close modal
  document.getElementById("us-cancel").addEventListener("click", () => {
    modal.style.display = "none";
    if (uploadedFiles.length === 0) return; // don't reset if files already uploaded
  });

  // Choose from device
  document.getElementById("us-choose-btn").addEventListener("click", () => {
    document.getElementById("us-file-input").click();
  });

  // File selected
  document.getElementById("us-file-input").addEventListener("change", async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    const allowed = config.maxNoOfFiles - uploadedFiles.length;
    if (allowed <= 0) {
      alert(`Maximum ${config.maxNoOfFiles} files allowed.`);
      return;
    }
    modal.style.display = "none";
    for (const file of files.slice(0, allowed)) {
      await handleFileSelected(file);
    }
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
  dropzone.addEventListener("drop", async (e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    if (!files.length) return;
    const allowed = config.maxNoOfFiles - uploadedFiles.length;
    if (allowed <= 0) {
      alert(`Maximum ${config.maxNoOfFiles} files allowed.`);
      return;
    }
    modal.style.display = "none";
    for (const file of files.slice(0, allowed)) {
      await handleFileSelected(file);
    }
  });


  // Edit Photo Modal
  const editModal = document.createElement("div");
  editModal.id = "us-edit-modal";
  editModal.style.cssText = `
  display: none;
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.4);
  z-index: 9999;
  align-items: center;
  justify-content: center;
`;
  editModal.innerHTML = `
  <div style="background: white; border-radius: 16px; width: 90%; max-width: 560px; font-family: inherit; overflow: hidden;">
    
    <!-- Header -->
    <div style="background: #008060; padding: 14px 20px; display: flex; justify-content: space-between; align-items: center;">
      <div style="color: #ffffff; font-weight: 600; font-size: 14px; display: flex; align-items: center; justify-content: center; gap: 3px;">
      <span style="display:flex; align-items:center;">
  ${EditPhotoIcon}
</span>
      <span>Edit Photo</span>
  </div>
      <div style="display: flex; gap: 8px;">
        <button id="us-discard-btn" style="background: white; color: #008060; border: none; border-radius: 6px; padding: 6px 14px; font-weight: 600; cursor: pointer;">Discard</button>
        <button id="us-save-btn" style="background: #005c45; color: #ffffff; border: none; border-radius: 6px; padding: 6px 14px; font-weight: 600; cursor: pointer;">Save</button>
      </div>
    </div>

    <!-- Image area -->
    <div style="background: #f4f6f8; padding: 16px; display: flex; justify-content: center; max-height: 340px; overflow: hidden;">
      <img id="us-crop-image" style="max-width: 100%; max-height: 300px; display: block;" />
    </div>

<!-- Tools -->
<div style="padding: 16px; display: flex; gap: 10px; justify-content: center;">
  
  <div style="position: relative;">
    <button id="us-crop-btn" style="background: #e6f2f0; color: #008060; border: none; border-radius: 8px; padding: 10px 20px; font-weight: 600; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 4px;">
      ${CropIcon}
      <span style="font-size: 11px; letter-spacing: 0.05em;">CROP</span>
    </button>
    <div id="us-crop-dropdown" style="display: none; position: absolute; bottom: 110%; left: 0; background: white; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden; min-width: 130px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
      <div class="us-crop-option" data-ratio="NaN" style="padding: 10px 14px; cursor: pointer; font-size: 13px;">Custom</div>
      <div class="us-crop-option" data-ratio="1.333" style="padding: 10px 14px; cursor: pointer; font-size: 13px;">4:3</div>
      <div class="us-crop-option" data-ratio="1.778" style="padding: 10px 14px; cursor: pointer; font-size: 13px;">16:9</div>
      <div class="us-crop-option" data-ratio="0.5625" style="padding: 10px 14px; cursor: pointer; font-size: 13px;">9:16</div>
    </div>
  </div>

  <button id="us-rotate-btn" style="background: #e6f2f0; color: #008060; border: none; border-radius: 8px; padding: 10px 20px; font-weight: 600; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 4px;">
    ${RotateIcon}
    <span style="font-size: 11px; letter-spacing: 0.05em;">ROTATE</span>
  </button>
  
<!--
  <button id="us-removebg-btn" style="background: #e6f2f0; color: #008060; border: none; border-radius: 8px; padding: 10px 20px; font-weight: 600; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 4px;">
    ${RemoveBgIcon}
    <span style="font-size: 11px; letter-spacing: 0.05em;">REMOVE BG</span>
  </button>
-->

</div>
  </div>
`;
  document.body.appendChild(editModal);

  let cropper = null;
  let currentFile = null;
  let uploadedFiles = [];

  function openEditModal(file, objectUrl) {
    currentFile = file;
    const img = document.getElementById("us-crop-image");
    img.src = objectUrl;
    editModal.style.display = "flex";

    // Init cropper after image loads
    img.onload = () => {
      if (cropper) cropper.destroy();
      cropper = new Cropper(img, { viewMode: 1, autoCropArea: 0.8 });
    };
  }

  // Crop dropdown toggle
  document.getElementById("us-crop-btn").addEventListener("click", () => {
    const dd = document.getElementById("us-crop-dropdown");
    dd.style.display = dd.style.display === "none" ? "block" : "none";
  });

  // Crop ratio options
  document.querySelectorAll(".us-crop-option").forEach(opt => {
    opt.addEventListener("click", () => {
      const ratio = parseFloat(opt.dataset.ratio);
      cropper.setAspectRatio(isNaN(ratio) ? NaN : ratio);
      document.getElementById("us-crop-dropdown").style.display = "none";
    });
  });

  // Rotate
  document.getElementById("us-rotate-btn").addEventListener("click", () => {
    if (cropper) cropper.rotate(90);
  });

  // Discard
  document.getElementById("us-discard-btn").addEventListener("click", () => {
    if (cropper) { cropper.destroy(); cropper = null; }
    const img = document.getElementById("us-crop-image");
    URL.revokeObjectURL(img.src);
    img.src = "";
    document.getElementById("us-file-input").value = ""; // reset input
    editModal.style.display = "none";
  });

  // Save
  document.getElementById("us-save-btn").addEventListener("click", () => {
    if (!cropper) return;
    const saveBtn = document.getElementById("us-save-btn");
    saveBtn.disabled = true;
    saveBtn.textContent = "Uploading...";

    cropper.getCroppedCanvas().toBlob(async (blob) => {
      const savedFile = new File([blob], currentFile.name, { type: currentFile.type });
      editModal.style.display = "none";
      if (cropper) cropper.destroy();
      cropper = null;
      const placeholder = document.getElementById("us-file-placeholder");
      placeholder.style.display = "block";
      placeholder.innerHTML = `
  <div style="display: flex; align-items: center; gap: 10px; color: #637381; font-size: 13px; padding: 4px 0;">
    <img src="https://cdn.jsdelivr.net/npm/line-md@1/svg/uploading-loop.svg" width="24" height="24" />
    <span>Uploading your file...</span>
  </div>
`;
      const uploadId = await saveFile(savedFile);
      saveBtn.disabled = false;
      saveBtn.textContent = "Save";
      showFileUploaded(savedFile, uploadId);
    });
  });

  function showFileUploaded(file, uploadId) {
    uploadedFiles.push({ file, uploadId });
    window.__uploadStudio.currentUploadId = uploadedFiles.map(f => f.uploadId).join(",");
    toggleBuyNowVisibility();

    const placeholder = document.getElementById("us-file-placeholder");
    placeholder.style.display = "block";
    placeholder.innerHTML = uploadedFiles.map((f, i) => `
    <div id="us-file-card-${i}" style="display: flex; align-items: center; justify-content: space-between; width: 100%; margin-bottom: 6px;">
      <div style="display: flex; align-items: center; gap: 8px;">
        <div style="background: #e6f2f0; padding: 6px; border-radius: 6px; font-size: 16px;">${photoicon}</div>
        <div>
          <div style="font-size: 13px; font-weight: 600; color: #212b36;">${f.file.name}</div>
          <div style="font-size: 11px; color: #637381;">${(f.file.size / 1024 / 1024).toFixed(2)} MB • <span style="color: #008060;">✓ Uploaded</span></div>
        </div>
      </div>
      <span class="us-remove-file" data-index="${i}" style="cursor: pointer; color: #aaa; font-size: 18px;">✕</span>
    </div>
  `).join("");

    // Remove file handlers
    document.querySelectorAll(".us-remove-file").forEach(btn => {
      btn.addEventListener("click", () => {
        const index = parseInt(btn.dataset.index);
        uploadedFiles.splice(index, 1);
        window.__uploadStudio.currentUploadId = uploadedFiles.map(f => f.uploadId).join(",");
        toggleBuyNowVisibility();
        if (uploadedFiles.length === 0) {
          placeholder.innerHTML = `📎 No file selected yet`;
          placeholder.style.color = "#aaa";
          if (config.condition === "YES") {
            addToCartBtn.disabled = true;
            addToCartBtn.style.opacity = "0.4";
          }
        } else {
          // re-render all remaining files
          placeholder.innerHTML = uploadedFiles.map((f, i) => `
  <div id="us-file-card-${i}" style="display: flex; align-items: center; justify-content: space-between; width: 100%; margin-bottom: 6px;">
    <div style="display: flex; align-items: center; gap: 8px;">
      <div style="background: #e6f2f0; padding: 6px; border-radius: 6px; font-size: 16px;">${photoicon}</div>
      <div>
        <div style="font-size: 13px; font-weight: 600; color: #212b36;">${f.file.name}</div>
        <div style="font-size: 11px; color: #637381;">${(f.file.size / 1024 / 1024).toFixed(2)} MB • <span style="color: #008060;">✓ Uploaded</span></div>
      </div>
    </div>
    <span class="us-remove-file" data-index="${i}" style="cursor: pointer; color: #aaa; font-size: 18px;">✕</span>
  </div>
`).join("");

          document.querySelectorAll(".us-remove-file").forEach(btn => {
            btn.addEventListener("click", () => {
              const index = parseInt(btn.dataset.index);
              uploadedFiles.splice(index, 1);
              window.__uploadStudio.currentUploadId = uploadedFiles.map(f => f.uploadId).join(",");
              if (uploadedFiles.length === 0) {
                placeholder.innerHTML = `📎 No file selected yet`;
                placeholder.style.color = "#aaa";
                if (config.condition === "YES") {
                  addToCartBtn.disabled = true;
                  addToCartBtn.style.opacity = "0.4";
                }
              }
            });
          });
        }
      });
    });

    if (config.condition === "YES") {
      addToCartBtn.disabled = false;
      addToCartBtn.style.opacity = "1";
    }
  }


  async function handleFileSelected(file) {
    const error = validate(file, config);
    if (error) {
      alert(error);
      return;
    }

    // saving pdf file
    const ext = file.name.split(".").pop().toUpperCase();
    if (ext === "PDF") {
      const uploadId = await saveFile(file);
      showFileUploaded(file, uploadId);
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    openEditModal(file, objectUrl);
  }

  async function saveFile(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const base64 = reader.result;
        // ⬇️ SWAP THIS BLOCK for AWS/NeoDB/Cloudinary etc.
        const uploadUrl = new URL('/api/pending-upload', appUrl);
        const res = await fetch(uploadUrl.href, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({ shop, productId, fileUrl: base64, fileType: file.type, uploadFieldId: config.id, fileName: file.name })
        });
        const data = await res.json();
        resolve(data.id);
        // ⬆️ SWAP ENDS HERE
      };
    });
  }

  function validate(file, config) {
    let ext = file.name.split(".").pop().toUpperCase();
    if (ext === "JPEG") ext = "JPG";
    const allowedTypes = config.fileTypes.split(",");
    if (!allowedTypes.includes(ext)) return "Allowed File Types- JPG,PNG,PDF"
    if (file.size / (1024 * 1024) > config.maxFileSize) {
      return `Max file size is ${config.maxFileSize}MB`
    }
    if (config.minFileSize && file.size / (1024 * 1024) < config.minFileSize) {
      return `Minimum file size is ${config.minFileSize}MB`
    }
    return null;
  }

  // Disable Add to Cart if condition is YES
  if (config.condition === "YES") {
    addToCartBtn.disabled = true;
    addToCartBtn.style.opacity = "0.4";
  }

  // Intercept fetch-based Add to Cart (cart page themes)
  const originalFetch = window.fetch;
  window.fetch = async function (...args) {
    let [resource, config] = args;
    const url = typeof resource === 'string' ? resource : resource?.url;
    if (url && url.includes('/cart/add')) {
      const uploadIds = window.__uploadStudio?.currentUploadId;
      if (uploadIds) {
        let body = config?.body;
        if (typeof body === 'string') {
          body += `&properties[_upload_id]=${encodeURIComponent(uploadIds)}`;
          config = { ...config, body };
        } else if (body instanceof URLSearchParams) {
          body.append('properties[_upload_id]', uploadIds);
          config = { ...config, body };
        } else if (body instanceof FormData) {
          body.append('properties[_upload_id]', uploadIds);
          config = { ...config, body };
        }
        args = [resource, config];

        const response = await originalFetch.apply(this, args);

        if (response.ok) {
          const cartData = await response.clone().json();
          const lineItem = cartData?.items?.[0];
          if (lineItem) {
            await originalFetch('/cart/change.js', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                id: lineItem.key,
                properties: { _upload_id: uploadIds }
              })
            });
          }
        }

        return response;
      }
    }
    return originalFetch.apply(this, args);
  };

  // Intercept form submit-based Add to Cart (cart drawer themes)
  document.addEventListener('submit', function (event) {
    const form = event.target;
    if (form.action && form.action.includes('/cart/add')) {
      const uploadIds = window.__uploadStudio.currentUploadId;
      if (uploadIds) {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = 'properties[_upload_id]';
        input.value = uploadIds;
        form.appendChild(input);
      }
    }
  }, true);

})();