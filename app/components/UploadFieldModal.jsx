import { useState, Fragment, useEffect } from "react";
import { useFetcher } from "react-router";
import { AppProvider } from "@shopify/polaris";
import enTranslations from "@shopify/polaris/locales/en.json";
import "@shopify/polaris/build/esm/styles.css";


function CustomStepper({ currentStep }) {
    const steps = ["Step 1", "Step 2"];
    return (
        <div className="flex items-center justify-center w-full max-w-[400px] mx-auto mb-10 mt-4">
            {steps.map((label, index) => {
                const stepNum = index + 1;
                const isCompleted = currentStep > stepNum;
                const isActive = currentStep === stepNum;
                const isLast = index === steps.length - 1;
                return (
                    <Fragment key={label}>
                        <div className="flex flex-col items-center">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-colors duration-300 ${isCompleted ? "bg-[#008060] border-2 border-[#008060] text-white" : isActive ? "bg-white border-[2.5px] border-[#008060] text-[#008060]" : "bg-white border-2 border-[#dfe3e8] text-[#919eab]"}`}>
                                {isCompleted ? "✓" : stepNum}
                            </div>
                            <div className={`mt-2 text-xs ${isActive ? "text-[#212b36] font-bold" : "text-[#637381]"}`}>{label}</div>
                        </div>
                        {!isLast && (
                            <div className={`h-[2px] w-16 mb-4 mx-2 ${isCompleted ? "bg-[#008060]" : "bg-[#dfe3e8]"}`} />
                        )}
                    </Fragment>
                );
            })}
        </div>
    );
}

//------------- Step 1--------------
function Step1Location({ currentStep, formData, setFormData, onNext, onClose, products, uploadFields, editingField }) {

    const [nameError, setNameError] = useState("");

    // filters products if they are linked to another uploadfield.
    const usedProducts = uploadFields
        .filter(f => f.id !== editingField?.id) // exclude current field
        .flatMap(f => f.linkedProductIds ? f.linkedProductIds.split(",") : [])
        .filter(Boolean);

    const availableProducts = products.filter(p => !usedProducts.includes(p.id));

    const selectedIds = (formData.linkedProductIds || "").split(",").filter(Boolean);
    return (
        <div>
            {/* Header */}
            <div className="flex flex-col items-center justify-center gap-1">
                <h1 className="!text-xl !font-bold !text-gray-900">New Upload Field</h1>
                <p className="text-sm text-gray-500 mt-1">Set up how and where customers can upload files for their orders.</p>
            </div>
            <CustomStepper currentStep={currentStep} />
            <div className="flex flex-col gap-2 px-3 py-3" >

                {/* Apply to all products? */}
                <div className="flex flex-col gap-2">
                    <h3 className="!text-sm !font-semibold text-gray-900 flex items-center gap-1"> Upload Location</h3>
                    <div
                        className={`flex justify-between items-center px-4 py-3 rounded-lg border cursor-pointer ${formData.isGlobal ? "bg-[#f0faf5] border-[#008060]" : "bg-gray-50 border-gray-200"}`}
                        onClick={() => {
                            const newIsGlobal = !formData.isGlobal;
                            if (newIsGlobal) {
                                setFormData({
                                    ...formData,
                                    isGlobal: true,
                                    linkedProductIds: availableProducts.map(p => p.id).join(",")
                                });
                            } else {
                                setFormData({ ...formData, isGlobal: false, linkedProductIds: "" });
                            }
                        }}
                    >
                        <span className={`text-sm font-medium ${formData.isGlobal ? "text-[#008060]" : "text-gray-700"}`}>Apply to all products</span>
                        <div className={`w-10 h-5 rounded-full transition-colors ${formData.isGlobal ? "bg-[#008060]" : "bg-gray-300"}`}>
                            <div className={`w-4 h-4 bg-white rounded-full mt-0.5 transition-transform duration-200 ${formData.isGlobal ? "translate-x-5 ml-0.5" : "translate-x-0.5"}`}></div>
                        </div>
                    </div>
                    <p className="text-xs text-gray-500">When enabled, this upload form will apply to every product in your store.</p>
                </div>

                {/* Form Name */}
                <div className="flex flex-col gap-1 mt-4">
                    <label className="text-sm font-medium text-gray-700">Form Name</label>
                    <input
                        type="text"
                        placeholder="e.g. Product Custom Upload Form"
                        value={formData.name}
                        onChange={(e) => {
                            setFormData({ ...formData, name: e.target.value });
                            setNameError("");
                        }}
                        onBlur={() => {
                            if (!formData.name.trim()) setNameError("Form name is required.");
                        }}
                        className={`border rounded-lg px-3 py-2 text-sm outline-none ${nameError ? "border-red-400 focus:border-red-400" : "border-gray-200 focus:border-[#008060]"}`}
                    />
                    {nameError && <p className="text-xs text-red-500">{nameError}</p>}
                    <p className="text-xs text-gray-500">This name will be displayed on the dashboard to identify the upload form.</p>
                </div>

                {/* Product */}
                <div className="flex flex-col gap-1 mt-4">
                    <label className="text-sm font-medium text-gray-700">Product</label>
                    {!formData.isGlobal && (
                        <div className="flex flex-col gap-2 border border-gray-200 rounded-lg p-3 max-h-40 overflow-y-auto">
                            {availableProducts.map((product) => (
                                <label key={product.id} className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={selectedIds.includes(product.id)}
                                        onChange={(e) => {
                                            const ids = formData.linkedProductIds ? formData.linkedProductIds.split(",") : [];
                                            if (e.target.checked) {
                                                setFormData({ ...formData, linkedProductIds: [...ids, product.id].join(",") });
                                            } else {
                                                setFormData({ ...formData, linkedProductIds: ids.filter(id => id !== product.id).join(",") });
                                            }
                                        }}
                                        className="accent-[#008060]"
                                    />
                                    <span className="text-sm text-gray-700">{product.title}</span>
                                </label>
                            ))}
                        </div>
                    )}
                    <p className="text-xs text-gray-500">Choose product for which upload button will be available.</p>
                </div>

                {/* Upload Button Name */}
                <div className="flex flex-col gap-1">
                    <label className="text-sm font-medium text-gray-700">Upload Button Name</label>
                    <input
                        type="text"
                        placeholder="e.g Upload your file"
                        value={formData.buttonName}
                        onChange={(e) => { setFormData({ ...formData, buttonName: e.target.value }) }}
                        className="border border-gray-200 rounded-lg px-3 py-2  outline-none focus:border-[#008060]"
                    />
                    <p className="text-xs text-gray-500">what will customer see written on the button</p>
                </div>

                {/* Upload instructions */}
                <div className="flex flex-col gap-1">
                    <label className=" text-sm font-medium text-gray-700">Upload Instructions</label>
                    <textarea
                        type="text"
                        placeholder="e.g Please upload high resolution image (min 300 DPI) in JPG or PNG format"
                        value={formData.instructions}
                        onChange={(e) => { setFormData({ ...formData, instructions: e.target.value }) }}
                        className="border border-gray-200 rounded-lg px-3 py-2  outline-none focus:border-[#008060] h-20"
                    />
                    <p className="text-xs text-gray-500">These instuctions appear above the upload button on the product page to guide customers</p>
                </div>

                {/* Buttons */}
                <div className="flex justify-between items-center mt-6">
                    <button
                        onClick={onClose}
                        className="text-sm border border-gray-200 rounded-lg px-4 py-2 text-gray-600 hover:bg-gray-50"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => {
                            const duplicate = uploadFields
                                .filter(f => f.id !== editingField?.id)
                                .some(f => f.name.trim().toLowerCase() === formData.name.trim().toLowerCase());
                            if (duplicate) {
                                setNameError("An upload field with this name already exists.");
                                return;
                            }
                            onNext();
                        }}
                        disabled={!formData.name.trim()}
                        className="text-sm bg-[#008060] text-white rounded-lg px-4 py-2 font-medium hover:bg-[#006e52] disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Next Step →
                    </button>
                </div>
            </div>
        </div>
    );
}

function Step2Themes({ currentStep, formData, setFormData, onNext, onPrev, handleFinish }) {

    const [sizeError, setSizeError] = useState("");

    return (
        <div>
            {/* Header */}
            <div className="flex flex-col gap-2 justify-center items-center mt-2">
                <h2 className="!font-bold !text-xl">New Upload Field</h2>
                <p className="!text-sm !text-gray-400">Set up how and where customers can upload files for their orders.</p>
            </div>

            <CustomStepper currentStep={currentStep} />

            <div className="flex flex-col gap-2 px-3 py-3" >

                {/* Accepted File Types */}
                <div className="flex flex-col gap-1">
                    <label className="text-sm font-medium text-gray-700">Accepted File Types</label>
                    <div className="flex gap-4 border border-gray-200 rounded-lg px-3 py-2">
                        {["JPG", "PNG", "PDF"].map((type) => {
                            const selected = formData.fileTypes.split(",").filter(Boolean);
                            return (
                                <label key={type} className="flex items-center gap-2 cursor-pointer text-sm text-gray-700">
                                    <input
                                        type="checkbox"
                                        checked={selected.includes(type)}
                                        onChange={(e) => {
                                            const updated = e.target.checked
                                                ? [...selected, type]
                                                : selected.filter(t => t !== type);
                                            setFormData({ ...formData, fileTypes: updated.join(",") });
                                        }}
                                        className="accent-[#008060]"
                                    />
                                    {type}
                                </label>
                            );
                        })}
                    </div>
                    <p className="text-xs text-gray-500">Select which file formats customers can upload.</p>
                </div>

                {/* Max No. of Files */}
                <div className="flex flex-col gap-1">
                    <label className="text-sm font-medium text-gray-700">Max No. of Files</label>
                    <input
                        type="number"
                        min={1}
                        max={10}
                        value={formData.maxNoOfFiles}
                        onChange={(e) => setFormData({ ...formData, maxNoOfFiles: parseInt(e.target.value) || 1 })}
                        className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#008060]"
                    />
                    <p className="text-xs text-gray-500">Maximum number of files a customer can upload.</p>
                </div>

                {/* Min File Size */}
                <div className="flex flex-col gap-1">
                    <label className="text-sm font-medium text-gray-700">Min File Size (MB)</label>
                    <input
                        type="number"
                        min={0}
                        max={500}
                        value={formData.minFileSize ?? ""}
                        onChange={(e) => {
                            const val = e.target.value;
                            const num = parseInt(val);
                            if (val === "") { setFormData({ ...formData, minFileSize: null }); setSizeError(""); return; }
                            if (num > 500) { setSizeError("Min file size cannot exceed 500MB."); return; }
                            if (formData.maxFileSize && num >= formData.maxFileSize) { setSizeError("Min file size must be less than max file size."); return; }
                            setSizeError("");
                            setFormData({ ...formData, minFileSize: num });
                        }}
                        className={`border rounded-lg px-3 py-2 text-sm outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none ${sizeError.includes("Min") ? "border-red-400 focus:border-red-400" : "border-gray-200 focus:border-[#008060]"}`}
                    />
                    {sizeError.includes("Min") && <p className="text-xs text-red-500">{sizeError}</p>}
                    <p className="text-xs text-gray-500">Minimum file size a customer can upload.</p>
                </div>

                {/* Max File Size */}
                <div className="flex flex-col gap-1">
                    <label className="text-sm font-medium text-gray-700">Max File Size (MB)</label>
                    <input
                        type="number"
                        min={1}
                        max={500}
                        value={formData.maxFileSize ?? ""}
                        onChange={(e) => {
                            const val = e.target.value;
                            const num = parseInt(val);
                            if (val === "") { setFormData({ ...formData, maxFileSize: null }); setSizeError("Max file size is required."); return; }
                            if (num > 500) { setSizeError("Max file size cannot exceed 500MB."); return; }
                            if (formData.minFileSize && num <= formData.minFileSize) { setSizeError("Max file size must be greater than min file size."); return; }
                            setSizeError("");
                            setFormData({ ...formData, maxFileSize: num });
                        }}
                        className={`border rounded-lg px-3 py-2 text-sm outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none ${sizeError.includes("Max") ? "border-red-400 focus:border-red-400" : "border-gray-200 focus:border-[#008060]"}`}
                    />
                    {sizeError.includes("Max") && <p className="text-xs text-red-500">{sizeError}</p>}
                    <p className="text-xs text-gray-500">Maximum file size a customer can upload.</p>
                </div>

                {/* Buttons */}
                <div className="flex justify-between items-center mt-6">
                    <button
                        onClick={onPrev}
                        className="text-sm border border-gray-200 rounded-lg px-4 py-2 text-gray-600 hover:bg-gray-50"
                    >
                        Previous
                    </button>
                    <button
                        onClick={handleFinish}
                        disabled={!!sizeError || !formData.maxFileSize}
                        className="text-sm bg-[#008060] text-white rounded-lg px-4 py-2 font-medium hover:bg-[#006e52] disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Finish Setup
                    </button>
                </div>
            </div>
        </div>
    )
}

export default function UploadFieldModal({ isOpen, onClose, products, uploadFields, editingField }) {

    const [currentStep, setCurrentStep] = useState(1);
    const [formData, setFormData] = useState({
        name: "",
        isGlobal: false,
        linkedProductIds: "",
        condition: "NO",
        storageLocation: "APP_STORAGE",
        buttonLocation: "PRODUCT_PAGE",
        buttonName: "",
        displayTheme: "DYNAMIC",
        instructions: "",
        minFileSize: null,
        maxFileSize: 5,
        fileTypes: "JPG,PNG,PDF",
        maxNoOfFiles: 1,
        filePreview: true,
        showPreviouslyUsed: true,
        fileSavesAs: "PNG",
        minWidth: null,
        minHeight: null,
        imageCropping: "ALLOWED",
        imageRotation: "ALLOWED",
        aiBackgroundRemover: "",
        isEnabled: true,
    });

    useEffect(() => {
        if (!isOpen) return;
        if (editingField && Object.keys(editingField).length > 0) {
            setFormData({
                name: editingField.name || "",
                isGlobal: editingField.isGlobal || false,
                linkedProductIds: editingField.linkedProductIds || "",
                condition: editingField.condition || "NO",
                storageLocation: editingField.storageLocation || "APP_STORAGE",
                buttonLocation: editingField.buttonLocation || "PRODUCT_PAGE",
                buttonName: editingField.buttonName || "",
                displayTheme: editingField.displayTheme || "DYNAMIC",
                instructions: editingField.instructions || "",
                minFileSize: editingField.minFileSize || null,
                maxFileSize: editingField.maxFileSize || 5,
                fileTypes: editingField.fileTypes || "JPG,PNG,PDF",
                maxNoOfFiles: editingField.maxNoOfFiles || 1,
                filePreview: editingField.filePreview ?? true,
                showPreviouslyUsed: editingField.showPreviouslyUsed ?? true,
                fileSavesAs: editingField.fileSavesAs || "PNG",
                minWidth: editingField.minWidth || null,
                minHeight: editingField.minHeight || null,
                imageCropping: editingField.imageCropping || "ALLOWED",
                imageRotation: editingField.imageRotation || "ALLOWED",
                aiBackgroundRemover: editingField.aiBackgroundRemover || "",
                isEnabled: editingField.isEnabled ?? true,
            });
        } else {
            setFormData({
                name: "",
                isGlobal: false,
                linkedProductIds: "",
                condition: "NO",
                storageLocation: "APP_STORAGE",
                buttonLocation: "PRODUCT_PAGE",
                buttonName: "",
                displayTheme: "DYNAMIC",
                instructions: "",
                minFileSize: null,
                maxFileSize: 5,
                fileTypes: "JPG,PNG,PDF",
                maxNoOfFiles: 1,
                filePreview: true,
                showPreviouslyUsed: true,
                fileSavesAs: "PNG",
                minWidth: null,
                minHeight: null,
                imageCropping: "ALLOWED",
                imageRotation: "ALLOWED",
                aiBackgroundRemover: "",
                isEnabled: true,
            });
        }
        setCurrentStep(1);
    }, [isOpen]);

    // inside component
    const fetcher = useFetcher();

    const handleFinish = () => {
        const fd = new FormData();
        const isEditing = editingField && Object.keys(editingField).length > 0;
        fd.append("intent", isEditing ? "update_upload_field" : "create_upload_field");
        if (isEditing) fd.append("id", editingField.id);
        fd.append("data", JSON.stringify({
            name: formData.name,
            isGlobal: formData.isGlobal,
            linkedProductIds: formData.linkedProductIds,
            condition: formData.condition,
            storageLocation: formData.storageLocation,
            buttonLocation: formData.buttonLocation,
            buttonName: formData.buttonName,
            displayTheme: formData.displayTheme,
            instructions: formData.instructions,
            minFileSize: formData.minFileSize,
            maxFileSize: formData.maxFileSize,
            fileTypes: formData.fileTypes,
            maxNoOfFiles: formData.maxNoOfFiles,
            filePreview: formData.filePreview,
            showPreviouslyUsed: formData.showPreviouslyUsed,
            fileSavesAs: formData.fileSavesAs,
            minWidth: formData.minWidth,
            minHeight: formData.minHeight,
            imageCropping: formData.imageCropping,
            imageRotation: formData.imageRotation,
            aiBackgroundRemover: formData.aiBackgroundRemover,
            isEnabled: formData.isEnabled,
        }));
        fetcher.submit(fd, { method: "post", action: "/app/dashboard" });
        onClose();
    };

    if (!isOpen) {
        return null;
    }


    return (
        <AppProvider i18n={enTranslations}>

            <div className="flex justify-center items-center w-full h-full fixed inset-0 z-50" style={{ backgroundColor: "rgba(0,0,0,0.4)" }}>{/* Outer Div */}
                <div className="bg-white max-w-2xl w-full rounded-lg overflow-y-auto max-h-[90vh] px-3 py-3">
                    {currentStep === 1 && <Step1Location currentStep={currentStep} products={products} formData={formData} setFormData={setFormData} onNext={() => setCurrentStep(2)} onClose={onClose} uploadFields={uploadFields} editingField={editingField} />}
                    {currentStep === 2 && <Step2Themes currentStep={currentStep} formData={formData} setFormData={setFormData} handleFinish={handleFinish} onNext={() => setCurrentStep(3)} onPrev={() => setCurrentStep(1)} />}
                </div>
            </div>

        </AppProvider>
    )
}