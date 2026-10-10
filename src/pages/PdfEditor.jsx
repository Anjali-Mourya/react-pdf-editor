import { useRef, useState } from "react";
import Header from "../components/layout/Header";
import LeftSidebar from "../components/layout/LeftSidebar";
import RightToolbar from "../components/layout/RightToolbar";
import EditorWorkspace from "../components/layout/EditorWorkspace";
import BottomToolbar from "../components/layout/BottomToolbar";
import PropertiesPanel from "../components/panels/PropertiesPanel";

import usePdf from "../hooks/usePdf";
import useEditorStore from "../store/editorStore";
import useKeyboardShortcuts from "../hooks/useKeyBoardShortcuts";

import { createTextElement, createImageElement, } from "../types/editorModals";

import {
  createEditedPdf,
  downloadPdf,
} from "../services/pdf/pdfWriter";


function PdfEditor() {
  const {
    pdf,
    file,
    loading,
    error,
    openPdf,
  } = usePdf();

  const {
    elements,
    selectedElementId,
    activeTool,
    selectedPdfText,
    removedPdfTexts,
    editedTexts,

    setActiveTool,
    setSelectedElementId,

    addElement,
    updateElement,
    deleteElement,

    selectPdfText,
    editPdfText,
    removePdfText,
    clearSelection,
    ocrWords,
selectedOcrWord,
editedOcrWords,
removedOcrWords,
setRecognizedOcrWords,
selectOcrWord,
editOcrWord,
removeOcrWord,
  } = useEditorStore();

  const [currentPage, setCurrentPage] = useState(1);
  const [scale, setScale] = useState(1.2);
  const imageInputRef = useRef(null);
  const ocrActionRef = useRef(null);
  const [ocrLoading, setOcrLoading] = useState(false);

  const handleSelectOcrWord = (word) => {
  if (word) {
    setSelectedElementId(null);
    selectPdfText(null);
  }

  selectOcrWord(word);
};

  // --------------------------------------------------
  // SELECT EDITOR ELEMENT
  // --------------------------------------------------

  const handleSelectElement = (elementId) => {
    // PDF text selection and editor element
    // selection are mutually exclusive.
    selectPdfText(null);

    setSelectedElementId(elementId);
  };

  // --------------------------------------------------
  // DOWNLOAD / EXPORT PDF
  // --------------------------------------------------

  const handleDownloadPdf = async () => {
    try {
      if (!file) {
        alert("Please open a PDF first.");
        return;
      }


      const pdfBytes = await createEditedPdf({
        file,
        removedPdfTexts,
        editedTexts,
        elements,
      });

      const baseName = file.name.replace(
        /\.pdf$/i,
        "",
      );

      await downloadPdf(
        pdfBytes,
        `${baseName}-edited.pdf`,
      );
    } catch (exportError) {
      console.error(
        "PDF export failed:",
        exportError,
      );

      alert(
        "Unable to export the PDF.",
      );
    }
  };

  // --------------------------------------------------
  // SELECT PDF TEXT
  // --------------------------------------------------

  const handleSelectPdfText = (text) => {
    if (text) {
      setSelectedElementId(null);
    }

    selectPdfText(text);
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
  // CLEAR ALL SELECTION
  // --------------------------------------------------

  const handleClearSelection = () => {
    setSelectedElementId(null);
    selectPdfText(null);

    // Only call this if your store exposes it.
    if (typeof clearSelection === "function") {
      clearSelection();
    }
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

  const handleFileSelect = async (
    selectedFile,
  ) => {
    handleClearSelection();

    await openPdf(selectedFile);

    setCurrentPage(1);
    setScale(1.2);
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

  // OPEN IMAGE FILE PICKER
  const handleImageToolClick = () => {
    if (!pdf) {
      alert("Please open a PDF first.");
      return;
    }

    imageInputRef.current?.click();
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

  // --------------------------------------------------
  // KEYBOARD SHORTCUTS
  // --------------------------------------------------

  useKeyboardShortcuts({
    selectedElementId,
    onDelete:
      handleDeleteElement,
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



  const handleRecognizeText = async () => {
    if (!ocrActionRef.current) {
      alert("Please wait for the PDF page to load.");
      return;
    }

    setOcrLoading(true);

    try {
      await ocrActionRef.current();
    } catch (error) {
      console.error("OCR failed:", error);
    } finally {
      setOcrLoading(false);
    }
  };

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-gray-100">
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleImageFileChange}
      />

      {/* HEADER */}

      <Header
        onFileSelect={
          handleFileSelect
        }
        pdf={pdf}
        onDownload={
          handleDownloadPdf
        }
        onRecognizeText={handleRecognizeText}
        ocrLoading={ocrLoading}
      />

      <div className="flex min-h-0 flex-1">

        {/* LEFT SIDEBAR */}

        <LeftSidebar
          pdf={pdf}
          currentPage={
            currentPage
          }
          onPageSelect={
            setCurrentPage
          }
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

          {/* EDITOR WORKSPACE */}
          <EditorWorkspace
            pdf={pdf}
            currentPage={currentPage}
            scale={scale}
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
            ocrActionRef={ocrActionRef}
            ocrLoading={ocrLoading}
            setOcrLoading={setOcrLoading}
            ocrWords={ocrWords}
selectedOcrWord={selectedOcrWord}
editedOcrWords={editedOcrWords}
removedOcrWords={removedOcrWords}
onRecognizedOcrWords={setRecognizedOcrWords}
onSelectOcrWord={handleSelectOcrWord}
onEditOcrWord={editOcrWord}
onRemoveOcrWord={removeOcrWord}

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
          onToolChange={
            setActiveTool
          }
          onImageClick={handleImageToolClick}
        />
        {/* PROPERTIES PANEL */}
        <PropertiesPanel
          selectedElement={
            selectedElement
          }
          onUpdateElement={
            handleUpdateElement
          }
        />
      </div>
    </div>
  );
}

export default PdfEditor;