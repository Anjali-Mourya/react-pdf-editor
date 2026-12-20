import { useCallback, useEffect, useRef, useState } from "react";
import { PanelLeft, SlidersHorizontal, Wrench } from "lucide-react";
import Header from "../components/layout/Header";
import LeftSidebar from "../components/layout/LeftSidebar";
import RightToolbar from "../components/layout/RightToolbar";
import EditorWorkspace from "../components/layout/EditorWorkspace";
import BottomToolbar from "../components/layout/BottomToolbar";
import PropertiesPanel from "../components/panels/PropertiesPanel";
import ManagePagesModal from "../components/editor/ManagePagesModal";
import usePdf from "../hooks/usePdf";
import useEditorStore from "../store/editorStore";
import useKeyboardShortcuts from "../hooks/useKeyBoardShortcuts";
import { mergePdfs } from "../services/pdf/mergePdfs";
import { createTextElement, createImageElement, createSignatureElement, } from "../types/editorModals";
import SignaturePad from "../components/editor/SignaturePad";
import { saveSignature, getSavedSignatures, deleteSavedSignature, } from "../storage/signatureStorage";
import {
  createEditedPdf,
  downloadPdf,
  savePdfAs
} from "../services/pdf/pdfWriter";
import {
  saveRecentHistory,
  getRecentHistory,
  // restoreRecentHistory,
  deleteRecentHistory,
} from "../services/history/recentHistoryService";
import {
  savePdfFile,
  savePdfSession,
  getPdfFile,
  getPdfSession,
} from "../services/history/recentHistoryDB";

function PdfEditor() {
  const { documents, activeDocumentId, pdf, file, loading, error, openPdf, selectDocument, removeDocument, } = usePdf();

  const { elements, selectedElementId, activeTool, selectedPdfText, removedPdfTexts, editedTexts, setActiveTool, setSelectedElementId,
    addElement, updateElement, deleteElement, copyElement, pasteElement, cutElement, duplicateElement, hasCopiedElement, undo, redo,
    selectPdfText, editPdfText, removePdfText, clearSelection, resetEditor, saveSession, loadSession, getSession,restoreSession } = useEditorStore();

  const [currentPage, setCurrentPage] = useState(1);
  const [scale, setScale] = useState(1.2);
  const [mobilePanel, setMobilePanel] = useState(null);
  const [pdfCopyRegion, setPdfCopyRegion] = useState(null);
  const regionCaptureRef = useRef(null);
  const [copiedPdfRegion, setCopiedPdfRegion] = useState(null);
  const regionExtractRef = useRef(null);
  const copyingPdfRegionRef = useRef(false);
  const [showManagePages, setShowManagePages] = useState(false);
  const [pageOrder, setPageOrder] = useState([]);
  const pageOrdersByDocumentRef = useRef(new Map());
  const [pendingSignatureSrc, setPendingSignatureSrc] = useState(null);
  const viewSettingsRef = useRef(new Map());
  const imageInputRef = useRef(null);
  const signatureInputRef = useRef(null);
  const [showPdfPreview, setShowPdfPreview] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState("");
  const [eraserColor, setEraserColor] = useState("#FFFFFF");
  const [mergeFiles, setMergeFiles] = useState([]);
  const [merging, setMerging] = useState(false);
  const [mergeError, setMergeError] = useState("");
  const multiplePdfInputRef = useRef(null);
  const [showSignatureOptions, setShowSignatureOptions] = useState(false);
  const [showSignaturePad, setShowSignaturePad] = useState(false);
  const [savedSignatures, setSavedSignatures] = useState([]);
  const [signatureStorageLoading, setSignatureStorageLoading] = useState(false);
  const [signatureStorageError, setSignatureStorageError] = useState("");
  const regionBackgroundCaptureRef = useRef(null);
  const [copiedPdfRegionWithoutBackground, setCopiedPdfRegionWithoutBackground] = useState(null);
  const [recentHistory, setRecentHistory] = useState([]);



  const handleSelectElement = (elementId) => {
    selectPdfText(null);
    setSelectedElementId(elementId);
  };
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleSelectPdfText = (text) => {
    if (text) {
      setSelectedElementId(null);
    }

    selectPdfText(text);
  };
  useEffect(() => {
    if (!activeDocumentId || !pdf?.numPages) {
      setPageOrder([]);
      return;
    }

    const savedPageOrder =
      pageOrdersByDocumentRef.current.get(activeDocumentId);

    if (savedPageOrder) {
      setPageOrder(savedPageOrder);
      return;
    }

    const initialPageOrder = Array.from(
      { length: pdf.numPages },
      (_, index) => ({
        id: crypto.randomUUID(),
        sourcePageIndex: index,
        rotation: 0,
      })
    );

    pageOrdersByDocumentRef.current.set(
      activeDocumentId,
      initialPageOrder
    );

    setPageOrder(initialPageOrder);
  }, [activeDocumentId, pdf?.numPages]);


useEffect(() => {
  let isMounted = true;

  const loadRecentFiles = async () => {
    try {
      const history = await getRecentHistory();

      if (isMounted) {
        setRecentHistory(history);
      }
    } catch (error) {
      console.error("Unable to load Recent History:", error);
    }
  };

  loadRecentFiles();

  return () => {
    isMounted = false;
  };
}, []);


  const handleCopyPdfRegion = async () => {
    if (!pdfCopyRegion) {
      alert("Select a PDF region first.");
      return;
    }

    if (typeof regionCaptureRef.current !== "function") {
      alert("PDF region capture is not ready. Please wait for the page to load.");
      return;
    }

    if (copyingPdfRegionRef.current) return;

    copyingPdfRegionRef.current = true;

    try {
      const imageData = await regionCaptureRef.current(
        pdfCopyRegion
      );

      if (
        typeof imageData !== "string" ||
        !imageData.startsWith("data:image/")
      ) {
        throw new Error("The selected PDF region could not be captured.");
      }

      setCopiedPdfRegion({
        src: imageData,
        width: pdfCopyRegion.width,
        height: pdfCopyRegion.height,
      });

      alert("PDF region copied successfully. You can paste it into an open PDF.");
    } catch (error) {
      console.error("PDF region copy failed:", error);
      alert(error.message || "Unable to copy this PDF region.");
    } finally {
      copyingPdfRegionRef.current = false;
    }
  };


const handleCopyPdfRegionWithoutBackground = async () => {
  if (!pdfCopyRegion) {
    alert("Please select a PDF region first.");
    return;
  }

  if (!regionBackgroundCaptureRef.current) {
    alert("Background capture is not ready.");
    return;
  }

  try {
    const imageData =
      await regionBackgroundCaptureRef.current(pdfCopyRegion);

    if (!imageData) {
      throw new Error("Could not capture selected region.");
    }

    setCopiedPdfRegionWithoutBackground({
      src: imageData,
      width: pdfCopyRegion.width,
      height: pdfCopyRegion.height,
    });

    alert("Region copied without background.");
  } catch (error) {
    console.error("Background copy error:", error);
    alert("Could not copy selected region.");
  }
};
  const handlePdfCopyRegionChange = (region) => {
    setPdfCopyRegion(region);
  };


  const handlePastePdfRegion = () => {
    if (!copiedPdfRegion?.src) {
      alert("Copy a PDF region first.");
      return;
    }

    if (!pdf) {
      alert("Open a destination PDF first.");
      return;
    }

    const pastedImage = createImageElement({
      id: crypto.randomUUID(),
      type: "image",
      pageNumber: currentPage,
      src: copiedPdfRegion.src,
      x: 100,
      y: 100,
      width: copiedPdfRegion.width,
      height: copiedPdfRegion.height,
    });

    addElement(pastedImage);

    selectPdfText(null);
    setSelectedElementId(pastedImage.id);
    setActiveTool("select");
  };


const handlePastePdfRegionWithoutBackground = () => {
  if (!copiedPdfRegionWithoutBackground?.src) {
    alert("Copy a PDF region without background first.");
    return;
  }

  if (!pdf) {
    alert("Open a destination PDF first.");
    return;
  }

  const pastedImage = createImageElement({
    id: crypto.randomUUID(),
    type: "image",
    pageNumber: currentPage,
    src: copiedPdfRegionWithoutBackground.src,
    x: 100,
    y: 100,
    width: copiedPdfRegionWithoutBackground.width,
    height: copiedPdfRegionWithoutBackground.height,
  });

  addElement(pastedImage);

  selectPdfText(null);
  setSelectedElementId(pastedImage.id);
  setActiveTool("select");
};

  const handleClearSelection = () => {
    setSelectedElementId(null);
    selectPdfText(null);

    if (typeof clearSelection === "function") {
      clearSelection();
    }
  };


  const saveCurrentDocumentState = () => {
    if (!activeDocumentId) return;

    saveSession(activeDocumentId);

    viewSettingsRef.current.set(activeDocumentId, {
      currentPage,
      scale,
    });
  };

  const restoreDocumentView = (documentId) => {
    const settings = viewSettingsRef.current.get(documentId);

    setCurrentPage(settings?.currentPage ?? 1);
    setScale(settings?.scale ?? 1.2);
  };

  const saveDocumentToRecentHistory = async (
  documentId,
  documentFile
) => {
  if (!documentId || !documentFile) return;

  try {
    // Step 1: Save the original PDF in IndexedDB.
    await savePdfFile(documentId, documentFile);

    // Step 2: Save only its metadata in localStorage.
    await saveRecentHistory({
      id: documentId,
      documentId,
      fileName: documentFile.name,
      fileSize: documentFile.size,
      fileLastModified: documentFile.lastModified,
    });

  } catch (error) {
    console.error("Unable to save Recent History:", error);
  }
};


useEffect(() => {
  if (!activeDocumentId || !file || !pdf?.numPages) return;

  const timer = setTimeout(async () => {
    try {
      // First save the latest editing state in memory.
      saveSession(activeDocumentId);

      // Get the saved editing session.
      const session = getSession(activeDocumentId);

      if (!session) return;

      // Save the editing session and view settings in IndexedDB.
      await savePdfSession(activeDocumentId, {
        editorSession: session,
        currentPage,
        scale,
        pageOrder,
      });
    } catch (error) {
      console.error("Unable to save PDF editing session:", error);
    }
  }, 1500);

  return () => {
    clearTimeout(timer);
  };
}, [
  activeDocumentId,
  file,
  pdf?.numPages,
  elements,
  selectedElementId,
  activeTool,
  selectedPdfText,
  removedPdfTexts,
  editedTexts,
  currentPage,
  scale,
  pageOrder,
  saveSession,
  getSession,
]);


  // --------------------------------------------------
  // DOWNLOAD / EXPORT PDF
  // --------------------------------------------------

  const handleDownloadPdf = async () => {
    try {
      if (!file || !activeDocumentId) {
        alert("Please open a PDF first.");
        return;
      }

      // Save the edits for the currently active PDF.
      saveCurrentDocumentState();

      // Retrieve only this PDF's editing session.
      const session = getSession(activeDocumentId);

      if (!session) {
        throw new Error("Could not find the active PDF editing session.");
      }
      const pdfBytes = await createEditedPdf({
        file,

        elements: session.elements ?? [],
        removedPdfTexts: session.removedPdfTexts ?? [],
        editedTexts: session.editedTexts ?? [],
        pageOrder:
          pageOrdersByDocumentRef.current.get(activeDocumentId) ??
          pageOrder,
      });

      const baseName = file.name.replace(/\.pdf$/i, "");

      await downloadPdf(pdfBytes, `${baseName}-edited.pdf`);
    } catch (exportError) {
      console.error("PDF export failed:", exportError);
      alert("Unable to export the PDF. Check the browser console for details.");
    }
  };
  const handlePreviewPdf = async () => {
    if (!file || !activeDocumentId) {
      alert("Please open a PDF first.");
      return;
    }

    setPreviewLoading(true);
    setPreviewError("");

    try {
      // Save the current editing session.
      saveCurrentDocumentState();

      const session = getSession(activeDocumentId);

      if (!session) {
        throw new Error(
          "Could not find the active PDF editing session."
        );
      }
      // Generate the edited PDF using the same export service.
      const pdfBytes = await createEditedPdf({

        file,
        elements: session.elements ?? [],
        removedPdfTexts: session.removedPdfTexts ?? [],
        editedTexts: session.editedTexts ?? [],
        pageOrder:
          pageOrdersByDocumentRef.current.get(activeDocumentId) ??
          pageOrder,
      });


      // Create a URL for the generated PDF.
      const blob = new Blob([pdfBytes], {
        type: "application/pdf",
      });

      const newPreviewUrl = URL.createObjectURL(blob);

      // Release the previous preview URL.
      setPreviewUrl((previousUrl) => {
        if (previousUrl) {
          URL.revokeObjectURL(previousUrl);
        }

        return newPreviewUrl;
      });

      setShowPdfPreview(true);
    } catch (error) {
      console.error("PDF preview failed:", error);

      setPreviewError(
        error.message || "Unable to preview the edited PDF."
      );
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleSaveAs = async () => {
    if (!file || !activeDocumentId) {
      alert("Please open a PDF first.");
      return;
    }

    try {
      saveCurrentDocumentState();

      const session = getSession(activeDocumentId);
      if (!session) {
        throw new Error("Could not find the active PDF editing session.");
      }

      const pdfBytes = await createEditedPdf({
        file,
        elements: session.elements ?? [],
        removedPdfTexts: session.removedPdfTexts ?? [],
        editedTexts: session.editedTexts ?? [],
        pageOrder:
          pageOrdersByDocumentRef.current.get(activeDocumentId) ??
          pageOrder,
      });

      const baseName = file.name.replace(/\.pdf$/i, "");
      const suggestedName = `${baseName}-edited.pdf`;

      await savePdfAs(pdfBytes, suggestedName);   // ← uses the new function
    } catch (error) {
      console.error("Save As failed:", error);
      alert(error.message || "Unable to save the PDF.");
    }
  };
  // --------------------------------------------------
  // EDIT EXISTING PDF TEXT
  // --------------------------------------------------

  const handleEditPdfText = (
    textId,
    newText,
  ) => {
    editPdfText(
      textId,
      newText,
    );
  };

  // --------------------------------------------------
  // DELETE SELECTED ELEMENT
  // --------------------------------------------------

  const handleDeleteElement = (
    elementId,
  ) => {
    deleteElement(elementId);

    if (
      selectedElementId ===
      elementId
    ) {
      setSelectedElementId(null);
    }
  };

  // --------------------------------------------------
  // OPEN PDF
  // --------------------------------------------------


const handleFileSelect = async (selectedFile) => {
  // Preserve the document that is currently being edited.
  saveCurrentDocumentState();

  const openedDocumentId = await openPdf(selectedFile);

  if (!openedDocumentId) return;

  // Restore this document's editing session.
  loadSession(openedDocumentId);
  restoreDocumentView(openedDocumentId);

  // Save the original PDF and its Recent History metadata.
  await saveDocumentToRecentHistory(
    openedDocumentId,
    selectedFile
  );
};

const handleRestoreRecent = async (recentItem) => {
  if (!recentItem?.id) return;

  try {
    // Preserve the currently active PDF before switching.
    if (activeDocumentId) {
      saveSession(activeDocumentId);

      const currentSession = getSession(activeDocumentId);

      if (currentSession) {
        await savePdfSession(activeDocumentId, {
          editorSession: currentSession,
          currentPage,
          scale,
          pageOrder,
        });
      }

      viewSettingsRef.current.set(activeDocumentId, {
        currentPage,
        scale,
      });
    }

    // Retrieve the original PDF from IndexedDB.
    const recentFile = await getPdfFile(recentItem.id);

    if (!recentFile) {
      alert("The original PDF file could not be found in local storage.");
      return;
    }

    // Retrieve its saved editing session.
    const savedData = await getPdfSession(recentItem.id);

    // Reopen using the original document ID.
    const openedDocumentId = await openPdf(
      recentFile,
      recentItem.documentId || recentItem.id
    );

    if (!openedDocumentId) {
      throw new Error("Unable to reopen this PDF.");
    }

    // Restore the saved editing session.
    if (savedData?.editorSession) {
      restoreSession(openedDocumentId, savedData.editorSession);
    } else {
      loadSession(openedDocumentId);
    }

    // Restore page arrangement and viewing settings.
    if (savedData?.pageOrder?.length) {
      pageOrdersByDocumentRef.current.set(
        openedDocumentId,
        savedData.pageOrder
      );

      setPageOrder(savedData.pageOrder);
    }

    viewSettingsRef.current.set(openedDocumentId, {
      currentPage: savedData?.currentPage ?? 1,
      scale: savedData?.scale ?? 1.2,
    });

    setCurrentPage(savedData?.currentPage ?? 1);
    setScale(savedData?.scale ?? 1.2);

    // Refresh Recent History.
    setRecentHistory(await getRecentHistory());
  } catch (error) {
    console.error("Unable to reopen Recent PDF:", error);
    alert(error.message || "Unable to reopen this PDF.");
  }
};



  const handleDocumentSelect = (documentId) => {
    if (!documentId || documentId === activeDocumentId) return;

    // Save the current PDF before switching.
    saveCurrentDocumentState();

    // Activate and restore the selected PDF.
    selectDocument(documentId);
    loadSession(documentId);
    restoreDocumentView(documentId);
  };



  const handleRemoveDocument = (documentId) => {
    const documentToRemove = documents.find(
      (document) => document.id === documentId
    );

    if (!documentToRemove) return;

    const wasActive = documentId === activeDocumentId;

    // Save the active PDF before removing it.
    if (wasActive) {
      saveCurrentDocumentState();
    }

    // Also remove this PDF from the merge selection.
    setMergeFiles((previous) =>
      previous.filter(
        (item) =>
          !(
            item.name === documentToRemove.file.name &&
            item.size === documentToRemove.file.size &&
            item.lastModified === documentToRemove.file.lastModified
          )
      )
    );

    const remainingDocuments = documents.filter(
      (document) => document.id !== documentId
    );

    removeDocument(documentId);
    pageOrdersByDocumentRef.current.delete(documentId);

    if (wasActive) {
      const nextDocument = remainingDocuments[0];

      if (nextDocument) {
        loadSession(nextDocument.id);
        restoreDocumentView(nextDocument.id);
      } else {
        resetEditor();
        setCurrentPage(1);
        setScale(1.2);
      }
    }
  };

  const handleDeleteRecent = async (historyId) => {
  try {
    await deleteRecentHistory(historyId);

    setRecentHistory((prev) =>
      prev.filter((item) => item.id !== historyId)
    );
  } catch (error) {
    console.error("Failed to delete recent PDF:", error);
  }
};

  const handleMultipleFilesSelect = async (input) => {
    const selectedFiles = Array.isArray(input)
      ? input
      : Array.from(input.target.files ?? []);

    if (selectedFiles.length === 0) return;

    saveCurrentDocumentState();

    for (const selectedFile of selectedFiles) {
      const openedDocumentId = await openPdf(selectedFile);

      if (!openedDocumentId) continue;

      // Add the PDF to the merge list without duplicates.
      setMergeFiles((previous) => {
        const exists = previous.some(
          (item) =>
            item.name === selectedFile.name &&
            item.size === selectedFile.size &&
            item.lastModified === selectedFile.lastModified
        );

        return exists ? previous : [...previous, selectedFile];
      });

      loadSession(openedDocumentId);
      restoreDocumentView(openedDocumentId);
      // Save this PDF to Recent History.
await saveDocumentToRecentHistory(
  openedDocumentId,
  selectedFile
);
    }

    if (!Array.isArray(input) && input.target) {
      input.target.value = "";
    }
  };
  // --------------------------------------------------
  // REMOVE PDF TEXT
  // --------------------------------------------------

  const handleRemovePdfText = (
    textId,
  ) => {
    removePdfText(textId);
  };

  // --------------------------------------------------
  // ADD NEW TEXT
  // --------------------------------------------------

  const handleAddText = (
    x,
    y,
  ) => {
    const newText =
      createTextElement({
        id: crypto.randomUUID(),

        pageNumber:
          currentPage,

        text: "Type here",

        x,
        y,
      });

    addElement(newText);

    selectPdfText(null);

    setActiveTool("select");
  };

  // --------------------------------------------------
  // PLACE SIGNATURE
  // --------------------------------------------------

  const handlePlaceSignature = (x, y, src) => {
    if (!src) return;

    const signature = createSignatureElement({
      id: crypto.randomUUID(),
      pageNumber: currentPage,
      src,
      x,
      y,
      width: 200,
      height: 80,
    });

    addElement(signature);
    selectPdfText(null);
    setSelectedElementId(signature.id);
    setPendingSignatureSrc(null);
    setActiveTool("select");
  };

  // --------------------------------------------------
  // PLACE TICK MARK
  // --------------------------------------------------

  const handlePlaceTick = (x, y) => {
    const tick = {
      id: crypto.randomUUID(),
      type: "tick",
      pageNumber: currentPage,
      x,
      y,
      width: 40,
      height: 40,
      rotation: 0,
      style: {
        color: "#000000",
        opacity: 1,
        strokeWidth: 3,
      },
    };

    addElement(tick);
    selectPdfText(null);
    setSelectedElementId(tick.id);
    setActiveTool("select");
  };
  // OPEN IMAGE FILE PICKER
  const handleImageToolClick = () => {
    if (!pdf) {
      alert("Please open a PDF first.");
      return;
    }

    imageInputRef.current?.click();
  };
  const handleSignatureClick = () => {
    if (!pdf) {
      alert("Please open a PDF first.");
      return;
    }

    setShowSignatureOptions(true);
  };

  const loadSavedSignatures = useCallback(async () => {
    setSignatureStorageLoading(true);
    setSignatureStorageError("");

    try {
      const signatures = await getSavedSignatures();
      setSavedSignatures(signatures);
    } catch (error) {
      console.error("Could not load saved signatures:", error);
      setSignatureStorageError("Could not load saved signatures.");
    } finally {
      setSignatureStorageLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSavedSignatures();
  }, [loadSavedSignatures]);

  const handleSaveSignatureForReuse = async ({ name, dataUrl }) => {
    try {
      setSignatureStorageError("");

      await saveSignature({ name, dataUrl });
      await loadSavedSignatures();

      // Return to the signature menu so the new signature
      // can be selected for placement.
      setShowSignaturePad(false);
      setShowSignatureOptions(true);
    } catch (error) {
      console.error("Could not save signature:", error);
      setSignatureStorageError(
        error.message || "Could not save this signature."
      );
    }
  };

  const handleUseSavedSignature = (signature) => {
    if (!signature?.dataUrl) return;

    setPendingSignatureSrc(signature.dataUrl);
    setShowSignatureOptions(false);
    setActiveTool("signature-place");
  };

  const handleDeleteSavedSignature = async (signature) => {
    const confirmed = window.confirm(
      `Delete "${signature.name}" from your saved signatures?`
    );

    if (!confirmed) return;

    try {
      setSignatureStorageError("");

      await deleteSavedSignature(signature.id);
      await loadSavedSignatures();
    } catch (error) {
      console.error("Could not delete saved signature:", error);
      setSignatureStorageError(
        error.message || "Could not delete this signature."
      );
    }
  };

  const handleDrawnSignature = (signatureSrc) => {
    setPendingSignatureSrc(signatureSrc);
    setActiveTool("signature-place");
    setShowSignaturePad(false);
  };
  const handleSignatureFileChange = (event) => {
    const signatureFile = event.target.files?.[0];

    // Allow the same file to be selected again later.
    event.target.value = "";

    if (!signatureFile) return;

    if (!signatureFile.type.startsWith("image/")) {
      alert("Please select a valid signature image.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const source = reader.result;

      if (typeof source !== "string") {
        alert("Unable to read the signature image.");
        return;
      }

      const image = new Image();

      image.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          canvas.width = image.naturalWidth;
          canvas.height = image.naturalHeight;

          const context = canvas.getContext("2d");

          if (!context) {
            alert("Unable to process the signature image.");
            return;
          }

          context.drawImage(image, 0, 0);

          // Convert to PNG so PDF export can use the image.
          const signatureSrc = canvas.toDataURL("image/png");

          setPendingSignatureSrc(signatureSrc);
          setActiveTool("signature-place");

        } catch (error) {
          console.error("Signature conversion failed:", error);
          alert("Unable to process the signature image.");
        }
      };

      image.onerror = () => {
        alert("Unable to load the signature image.");
      };

      image.src = source;
    };

    reader.onerror = () => {
      alert("Unable to read the signature file.");
    };

    reader.readAsDataURL(signatureFile);
  };

  // ADD IMAGE TO CURRENT PDF PAGE

  const handleImageFileChange = (event) => {
    const imageFile = event.target.files?.[0];
    if (!imageFile) return;

    if (!imageFile.type.startsWith("image/")) {
      alert("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const source = reader.result;

      if (typeof source !== "string") {
        alert("Unable to read the selected image.");
        return;
      }

      const image = new Image();

      image.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          canvas.width = image.naturalWidth;
          canvas.height = image.naturalHeight;

          const context = canvas.getContext("2d");

          if (!context) {
            alert("Unable to process this image.");
            return;
          }

          context.drawImage(image, 0, 0);

          const pngDataUrl = canvas.toDataURL("image/png");

          const newImage = createImageElement({
            id: crypto.randomUUID(),
            pageNumber: currentPage,
            src: pngDataUrl,
            x: 100,
            y: 100,
            width: 200,
            height: 150,
          });

          addElement(newImage);
          selectPdfText(null);
          setSelectedElementId(newImage.id);
          setActiveTool("select");
        } catch (error) {
          console.error("Image conversion failed:", error);
          alert("Unable to convert this image.");
        }
      };

      image.onerror = () => {
        alert("Unable to load this image file.");
      };

      image.src = source;
    };

    reader.onerror = () => {
      alert("Unable to read the selected image.");
    };

    reader.readAsDataURL(imageFile);
    event.target.value = "";
  };
  useEffect(() => {
    const handleExternalPaste = (event) => {
      const target = event.target;
      const isTyping =
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      // Do not interrupt normal pasting into text fields.
      if (isTyping) return;

      const clipboardItems = Array.from(
        event.clipboardData?.items ?? []
      );

      // Prefer an image when the clipboard contains one.
      const imageItem = clipboardItems.find(
        (item) => item.type.startsWith("image/")
      );

      if (imageItem) {
        const imageFile = imageItem.getAsFile();
        if (!imageFile) return;

        event.preventDefault();

        const reader = new FileReader();

        reader.onload = () => {
          const source = reader.result;
          if (typeof source !== "string") return;

          const image = new Image();

          image.onload = () => {
            try {
              const canvas = document.createElement("canvas");
              canvas.width = image.naturalWidth;
              canvas.height = image.naturalHeight;

              const context = canvas.getContext("2d");
              if (!context) return;

              context.drawImage(image, 0, 0);

              const maxWidth = 400;
              const maxHeight = 300;

              const originalWidth = image.naturalWidth;
              const originalHeight = image.naturalHeight;

              const resizeRatio = Math.min(
                maxWidth / originalWidth,
                maxHeight / originalHeight,
                1
              );

              const newImage = createImageElement({
                id: crypto.randomUUID(),
                pageNumber: currentPage,
                src: canvas.toDataURL("image/png"),
                x: 100,
                y: 100,
                width: Math.round(originalWidth * resizeRatio),
                height: Math.round(originalHeight * resizeRatio),
              });

              addElement(newImage);
              selectPdfText(null);
              setSelectedElementId(newImage.id);
              setActiveTool("select");
            } catch (error) {
              console.error("Pasted image could not be processed:", error);
            }
          };

          image.onerror = () => {
            console.error("Could not load the pasted image.");
          };

          image.src = source;
        };

        reader.onerror = () => {
          console.error("Could not read the pasted image.");
        };

        reader.readAsDataURL(imageFile);
        return;
      }

      // Otherwise, paste plain text as a new editable text element.
      const text = event.clipboardData?.getData("text/plain");

      if (text?.trim()) {
        event.preventDefault();

        const newText = createTextElement({
          id: crypto.randomUUID(),
          pageNumber: currentPage,
          text,
          x: 100,
          y: 100,
        });

        addElement(newText);
        selectPdfText(null);
        setSelectedElementId(newText.id);
        setActiveTool("select");
      }


    };

    window.addEventListener("paste", handleExternalPaste);

    return () => {
      window.removeEventListener("paste", handleExternalPaste);
    };
  }, [
    currentPage,
    addElement,
    selectPdfText,
    setSelectedElementId,
    setActiveTool,
  ]);

  // --------------------------------------------------
  // UPDATE EDITOR ELEMENT
  // --------------------------------------------------

  const handleUpdateElement = (
    elementId,
    updates,
  ) => {
    updateElement(
      elementId,
      updates,
    );

    if (
      elementId !==
      selectedElementId
    ) {
      setSelectedElementId(
        elementId,
      );
    }
  };


  useKeyboardShortcuts({
    selectedElementId,
    hasInternalClipboard: hasCopiedElement,

    onDelete: handleDeleteElement,
    onCopy: copyElement,
    onPaste: () => pasteElement(currentPage),
    onCut: cutElement,
    onDuplicate: duplicateElement,

    onUndo: undo,
    onRedo: redo,

    // PDF region copy/paste
    pdfCopyRegion,
    activeTool,
    hasCopiedPdfRegion: Boolean(
      copiedPdfRegion?.src
    ),
    onCopyPdfRegion: handleCopyPdfRegion,
    onPastePdfRegion: handlePastePdfRegion,
  });
  // --------------------------------------------------
  // ZOOM
  // --------------------------------------------------

  const zoomIn = () => {
    setScale((previous) =>
      Math.min(
        previous + 0.1,
        3,
      ),
    );
  };

  const zoomOut = () => {
    setScale((previous) =>
      Math.max(
        previous - 0.1,
        0.5,
      ),
    );
  };

  // --------------------------------------------------
  // CURRENT SELECTED ELEMENT
  // --------------------------------------------------

  const selectedElement =
    elements.find(
      (element) =>
        element.id ===
        selectedElementId,
    ) || null;



  const handleMergePdfs = async () => {
    if (mergeFiles.length < 2 || merging) return;

    setMerging(true);
    setMergeError("");

    try {
      saveCurrentDocumentState();

      const editedFiles = [];

      for (const mergeFile of mergeFiles) {
        const document = documents.find(
          (item) =>
            item.file.name === mergeFile.name &&
            item.file.size === mergeFile.size &&
            item.file.lastModified === mergeFile.lastModified
        );

        if (!document) {
          throw new Error(`Could not find ${mergeFile.name} in open PDFs.`);
        }

        const session = getSession(document.id);


        const editedPdfBytes = await createEditedPdf({
          file: document.file,
          elements: session?.elements ?? [],
          removedPdfTexts: session?.removedPdfTexts ?? [],
          editedTexts: session?.editedTexts ?? [],
          pageOrder:
            pageOrdersByDocumentRef.current.get(document.id) ??
            Array.from(
              { length: document.pdf.numPages },
              (_, index) => ({
                id: `page-${index}`,
                sourcePageIndex: index,
                rotation: 0,
              })
            ),
        });

        editedFiles.push(
          new File(
            [editedPdfBytes],
            `${mergeFile.name.replace(/\.pdf$/i, "")}-edited.pdf`,
            { type: "application/pdf" }
          )
        );
      }

      const mergedBlob = await mergePdfs(editedFiles);

      const mergedFile = new File(
        [mergedBlob],
        "merged-document.pdf",
        { type: "application/pdf" }
      );

      const openedDocumentId = await openPdf(mergedFile);

      if (typeof openedDocumentId !== "string") {
        throw new Error("Unable to open the merged PDF.");
      }

      loadSession(openedDocumentId);
      restoreDocumentView(openedDocumentId);
      // Save the merged PDF to Recent History.
await saveDocumentToRecentHistory(
  openedDocumentId,
  mergedFile
);
    } catch (error) {
      console.error("Failed to merge edited PDFs:", error);
      setMergeError(error.message || "Unable to merge the edited PDFs.");
    } finally {
      setMerging(false);
    }
  };
  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <div className="pdf-app flex h-dvh min-h-0 flex-col overflow-hidden bg-gray-100">

      <input
        ref={multiplePdfInputRef}
        type="file"
        accept="application/pdf,.pdf"
        multiple
        className="hidden"
        onChange={handleMultipleFilesSelect}
      />

      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleImageFileChange}
      />
      <input
        ref={signatureInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleSignatureFileChange}
      />

      {showSignatureOptions && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-gray-900">
                Add Signature
              </h2>

              <button
                type="button"
                onClick={() => setShowSignatureOptions(false)}
                className="rounded-md px-3 py-1 text-gray-500 hover:bg-gray-100"
                aria-label="Close signature dialog"
              >
                ✕
              </button>
            </div>

            {signatureStorageError && (
              <p role="alert" className="mt-3 text-sm text-red-600">
                {signatureStorageError}
              </p>
            )}

            <div className="mt-4 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowSignatureOptions(false);
                  setShowSignaturePad(true);
                }}
                className="rounded-md bg-blue-600 px-4 py-3 text-white hover:bg-blue-700"
              >
                + Draw New Signature
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowSignatureOptions(false);
                  signatureInputRef.current?.click();
                }}
                className="rounded-md border border-gray-300 px-4 py-3 hover:bg-gray-50"
              >
                Upload Signature Image
              </button>
            </div>

            <div className="mt-6 border-t border-gray-200 pt-4">
              <h3 className="text-sm font-semibold text-gray-900">
                Saved Signatures
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                Select a saved signature to place it on the current PDF.
              </p>

              {signatureStorageLoading && (
                <p className="mt-3 text-sm text-gray-500">
                  Loading saved signatures...
                </p>
              )}

              {!signatureStorageLoading &&
                savedSignatures.length === 0 && (
                  <p className="mt-3 rounded-lg bg-gray-50 p-4 text-sm text-gray-500">
                    No saved signatures yet. Draw a signature and choose
                    "Save for Reuse" to keep it here.
                  </p>
                )}

              <div className="mt-3 space-y-3">
                {savedSignatures.map((signature) => (
                  <div
                    key={signature.id}
                    className="rounded-lg border border-gray-200 p-3"
                  >
                    <p className="mb-2 truncate text-sm font-medium text-gray-800">
                      {signature.name}
                    </p>

                    <div className="flex h-20 items-center justify-center overflow-hidden rounded-md bg-gray-50">
                      <img
                        src={signature.dataUrl}
                        alt={signature.name}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>

                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleUseSavedSignature(signature)}
                        className="flex-1 rounded-md bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700"
                      >
                        Use Signature
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteSavedSignature(signature)}
                        className="rounded-md border border-red-200 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowSignatureOptions(false)}
              className="mt-5 w-full rounded-md px-4 py-2 text-sm text-gray-600 hover:bg-gray-100"
            >
              Close
            </button>
          </div>
        </div>
      )}


      {showSignaturePad && (
        <SignaturePad
          onSave={handleDrawnSignature}
          onSaveForReuse={handleSaveSignatureForReuse}
          onCancel={() => setShowSignaturePad(false)}
        />
      )}

      {/* PDF PREVIEW MODAL */}
      {showPdfPreview && previewUrl && (
        <div className="fixed inset-0 z-100 flex flex-col bg-black/70 p-3 sm:p-6">
          <div className="mx-auto flex h-full w-full max-w-7xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
            {/* Preview Header */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-gray-200 px-4 py-3">
              <div className="min-w-0">
                <h2 className="font-semibold text-gray-900">
                  PDF Preview
                </h2>
                <p className="truncate text-xs text-gray-500">
                  {file?.name
                    ? `${file.name.replace(/\.pdf$/i, "")}-edited.pdf`
                    : "Edited PDF"}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const link = document.createElement("a");
                    link.href = previewUrl;
                    link.download = `${file?.name?.replace(/\.pdf$/i, "") || "document"}-edited.pdf`;
                    link.click();
                  }}
                  className="rounded-lg cursor-pointer bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                  Download
                </button>

                <button
                  type="button"
                  onClick={() => setShowPdfPreview(false)}
                  className="rounded-lg cursor-pointer border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  Close
                </button>
              </div>
            </div>

            {/* Generated PDF */}
            <div className="min-h-0 flex-1 bg-gray-200">
              <iframe
                key={previewUrl}
                src={previewUrl}
                title="Edited PDF Preview"
                className="h-full w-full border-0"
              />
            </div>
          </div>
        </div>
      )}

      {previewLoading && (
        <div className="fixed inset-0 z-110 flex items-center justify-center bg-black/40">
          <div className="rounded-xl bg-white px-6 py-5 text-center shadow-xl">
            <p className="font-medium text-gray-800">
              Preparing PDF preview...
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Applying your edits. Please wait.
            </p>
          </div>
        </div>
      )}

      {previewError && (
        <div
          role="alert"
          className="fixed bottom-5 right-5 z-120 max-w-md rounded-lg border border-red-200 bg-white p-4 shadow-lg"
        >
          <p className="text-sm text-red-700">
            {previewError}
          </p>
          <button
            type="button"
            onClick={() => setPreviewError("")}
            className="mt-2 text-sm font-medium text-gray-600 underline"
          >
            Dismiss
          </button>
        </div>
      )}
      {showManagePages && pdf && activeDocumentId && (
        <ManagePagesModal
          pdf={pdf}
          pageOrder={pageOrder}
          onChange={(nextPageOrder) => {
            pageOrdersByDocumentRef.current.set(
              activeDocumentId,
              nextPageOrder
            );

            setPageOrder(nextPageOrder);
          }}
          onClose={() => setShowManagePages(false)}
        />
      )}
      {/* HEADER */}


      <Header
        onFileSelect={handleFileSelect}
        onFilesSelect={handleMultipleFilesSelect}
        pdf={pdf}
        onDownload={handleDownloadPdf}
        onPreview={handlePreviewPdf}
        onSaveAs={handleSaveAs}
      />

      <nav
        aria-label="Editor panels"
        className="app-mobile-nav flex shrink-0 items-center gap-1 border-b border-gray-200 bg-white px-2 py-2 xl:hidden"
      >
        {[
          { id: "pages", label: "Pages", Icon: PanelLeft },
          { id: "tools", label: "Tools", Icon: Wrench },
          { id: "properties", label: "Properties", Icon: SlidersHorizontal },
        ].map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            aria-expanded={mobilePanel === id}
            aria-controls="mobile-editor-panel"
            onClick={() =>
              setMobilePanel((activePanel) =>
                activePanel === id ? null : id
              )
            }
            className={`flex min-w-0 flex-1 items-center justify-center gap-2 rounded-md px-2 py-2 text-xs font-medium ${
              mobilePanel === id
                ? "bg-blue-50 text-blue-700"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{label}</span>
          </button>
        ))}
      </nav>

      <div className="relative flex min-h-0 flex-1">
        {mobilePanel && (
          <button
            type="button"
            aria-label="Close editor panel"
            onClick={() => setMobilePanel(null)}
            className="absolute inset-0 z-30 bg-black/30 xl:hidden"
          />
        )}

        {/* LEFT SIDEBAR */}

        <LeftSidebar
          documents={documents}
          activeDocumentId={activeDocumentId}
          onDocumentSelect={(documentId) => {
            handleDocumentSelect(documentId);
            setMobilePanel(null);
          }}
          onRemoveDocument={handleRemoveDocument}
          pdf={pdf}
          currentPage={currentPage}
          onPageSelect={(pageNumber) => {
            setCurrentPage(pageNumber);
            setMobilePanel(null);
          }}
          pageOrder={pageOrder}
          recentHistory={recentHistory}
          onRestoreRecent={handleRestoreRecent}
          onDeleteRecent={handleDeleteRecent}
          className={`${
            mobilePanel === "pages"
              ? "absolute inset-y-0 left-0 z-40 flex! h-full! w-80! max-w-[90vw] shadow-xl xl:static xl:z-auto xl:h-auto! xl:w-60! xl:shadow-none"
              : "hidden xl:flex"
          }`}
        />

        {/* MAIN EDITOR */}

        <div className="flex min-w-0 flex-1 flex-col">
          {/* LOADING */}
          {loading && (
            <div className="border-b border-blue-100 bg-blue-50 px-4 py-2 text-center text-sm text-blue-700">
              Loading PDF...
            </div>
          )}
          {/* ERROR */}
          {error && (
            <div className="border-b border-red-100 bg-red-50 px-4 py-2 text-center text-sm text-red-700">
              {error}
            </div>
          )}

          {/* FILE NAME */}
          {file && (
            <div className="border-b border-gray-200 bg-white px-4 py-2 text-xs text-gray-500">
              {file.name}
            </div>
          )}


          {/* MERGE MULTIPLE PDF FILES */}
          <div className="merge-strip border-b border-gray-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-gray-800">
                  Merge PDFs
                </h3>
                <p className="merge-description mt-1 text-xs text-gray-500">
                  Combine multiple PDF files, then edit them as one document.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">

                <button
                  type="button"
                  onClick={handleMergePdfs}
                  disabled={merging || mergeFiles.length < 2}
                  className="merge-primary rounded-md cursor-pointer bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {merging
                    ? "Merging..."
                    : `Merge ${mergeFiles.length} PDFs`}
                </button>
                <button
                  type="button"
                  onClick={() => setShowManagePages(true)}
                  disabled={!pdf || !activeDocumentId}
                  className="rounded-md cursor-pointer border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Manage Pages
                </button>
              </div>
            </div>


            {mergeError && (
              <p role="alert" className="mt-3 text-sm text-red-600">
                {mergeError}
              </p>
            )}
          </div>
         
<div className="region-actions flex flex-wrap items-center gap-2">
  <button
    type="button"
    onClick={handleCopyPdfRegion}
    disabled={!pdfCopyRegion}
    className="whitespace-nowrap rounded bg-purple-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
  >
    Copy PDF Region
  </button>

  <button
    type="button"
    onClick={handlePastePdfRegion}
    disabled={!copiedPdfRegion?.src}
    className="whitespace-nowrap rounded bg-blue-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
  >
    Paste PDF Region
  </button>

  <button
    type="button"
    onClick={handleCopyPdfRegionWithoutBackground}
    disabled={!pdfCopyRegion}
    className="whitespace-nowrap rounded bg-purple-500 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-purple-600 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
  >
    Copy Without BG
  </button>

  <button
    type="button"
    onClick={handlePastePdfRegionWithoutBackground}
    disabled={!copiedPdfRegionWithoutBackground?.src}
    className="whitespace-nowrap rounded bg-blue-500 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
  >
    Paste Without BG
  </button>
</div>

          {/* EDITOR WORKSPACE */}
          <EditorWorkspace
            pdf={pdf}
            currentPage={currentPage}
            scale={scale}
            pendingSignatureSrc={pendingSignatureSrc}
            onPlaceSignature={handlePlaceSignature}
            onPlaceTick={handlePlaceTick}
            elements={elements}
            selectedElementId={selectedElementId}
            selectedPdfText={selectedPdfText}
            removedPdfTexts={removedPdfTexts}
            editedTexts={editedTexts}
            activeTool={activeTool}
            onSelectElement={handleSelectElement}
            onSelectPdfText={handleSelectPdfText}
            onDeleteElement={handleDeleteElement}
            onRemovePdfText={handleRemovePdfText}
            onAddText={handleAddText}
            onAddElement={addElement}
            onUpdateElement={handleUpdateElement}
            onEditPdfText={handleEditPdfText}
            eraserColor={eraserColor}
            regionCaptureRef={regionCaptureRef}
            onPdfCopyRegionChange={handlePdfCopyRegionChange}
            regionExtractRef={regionExtractRef}
            regionBackgroundCaptureRef={regionBackgroundCaptureRef}
              onOpenPdf={handleFileSelect}
          />
          {/* BOTTOM TOOLBAR */}
          <BottomToolbar
            currentPage={
              currentPage
            }
            totalPages={
              pdf?.numPages
            }
            scale={scale}
            onZoomOut={
              zoomOut
            }
            onZoomIn={
              zoomIn
            }
          />
        </div>
        {/* RIGHT TOOLBAR */}
        <RightToolbar
          activeTool={
            activeTool
          }
          onToolChange={(tool) => {
            setActiveTool(tool);
            setMobilePanel(null);
          }}
          onImageClick={() => {
            setMobilePanel(null);
            handleImageToolClick();
          }}
          onSignatureClick={() => {
            setMobilePanel(null);
            handleSignatureClick();
          }}
          eraserColor={eraserColor}
          onEraserColorChange={setEraserColor}
          className={`${
            mobilePanel === "tools"
              ? "absolute inset-y-0 right-0 z-40 flex! h-full! w-80! max-w-[90vw] shadow-xl xl:static xl:z-auto xl:h-auto! xl:w-52! xl:shadow-none"
              : "hidden xl:flex"
          }`}
        />
        {/* PROPERTIES PANEL */}
        <PropertiesPanel
          selectedElement={
            selectedElement
          }
          onUpdateElement={
            handleUpdateElement
          }
          className={`${
            mobilePanel === "properties"
              ? "absolute inset-y-0 right-0 z-40 flex! h-full! w-80! max-w-[90vw] shadow-xl xl:static xl:z-auto xl:h-auto! xl:w-64! xl:shadow-none"
              : "hidden xl:flex"
          }`}
        />
      </div>
    </div>
  );
}

export default PdfEditor;