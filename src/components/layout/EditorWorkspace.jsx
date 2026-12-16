import { useCallback, useState } from "react";

import PdfViewer from "../pdf/PdfViewer";
import EditorCanvas from "../editor/EditorCanvas";

function EditorWorkspace({
  pdf, onOpenPdf, currentPage, scale, elements, selectedElementId, selectedPdfText, removedPdfTexts, editedTexts, activeTool, onSelectElement, onSelectPdfText,
  onDeleteElement, onRemovePdfText, onAddText, onAddElement, onUpdateElement, pendingSignatureSrc, regionCaptureRef, regionExtractRef, selectedPdfTexts = [], onSelectPdfTexts, onPlaceSignature, onPlaceTick, onEditPdfText, ocrActionRef, ocrWords, selectedOcrWord,
  editedOcrWords, removedOcrWords, onRecognizedOcrWords, onSelectOcrWord, onEditOcrWord, onRemoveOcrWord, onPdfCopyRegionChange, regionBackgroundCaptureRef,
  eraserColor = "#FFFFFF",
}) {
  const [pageSize, setPageSize] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);

    const files = Array.from(event.dataTransfer.files);
    const pdfFile = files.find(
      (file) => file.type === "application/pdf"
    );

    if (pdfFile) {
      onOpenPdf?.(pdfFile);
    }
  };

  const handleFileSelect = (event) => {
    const file = event.target.files?.[0];

    if (file && file.type === "application/pdf") {
      onOpenPdf?.(file);
    }

    event.target.value = "";
  };
  // --------------------------------------------------
  // WORKSPACE BACKGROUND CLICK
  // --------------------------------------------------

  const handleWorkspaceClick = (
    event,
  ) => {
    if (
      event.target !==
      event.currentTarget
    ) {
      return;
    }

    onSelectElement(null);
    onSelectPdfText(null);
    onSelectOcrWord(null);
  };

  // --------------------------------------------------
  // PDF PAGE SIZE
  // --------------------------------------------------

  const handlePageSizeChange = useCallback((size) => {
    setPageSize(size);
  }, []);

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <main
      className="flex min-w-0 min-h-0 flex-1 items-start justify-center overflow-auto bg-gray-100 p-4"
      onClick={handleWorkspaceClick}
    >

      {!pdf ? (
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setIsDragging(false);
            }
          }}
          onDrop={handleDrop}
          onClick={(event) => event.stopPropagation()}
          className={`flex min-h-105 w-full max-w-2xl flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 text-center transition-all duration-200 ${isDragging
              ? "border-blue-500 bg-blue-50 scale-[1.01]"
              : "border-gray-300 bg-white hover:border-blue-400 hover:bg-blue-50/30"
            }`}
        >
          {/* Upload Icon */}
          <div
            className={`mb-6 flex h-20 w-20 items-center justify-center rounded-2xl transition-colors ${isDragging
                ? "bg-blue-100 text-blue-600"
                : "bg-blue-50 text-blue-500"
              }`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="38"
              height="38"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </div>

          {/* Heading */}
          <h2 className="text-xl font-semibold text-gray-900">
            {isDragging
              ? "Drop your PDF here"
              : "Drag & drop your PDF here"}
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            or click the button below to browse files
          </p>

          {/* Browse Button */}
          <label
            className="mt-7 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>

            Browse Files

            <input
              type="file"
              accept="application/pdf,.pdf"
              className="hidden"
              onChange={handleFileSelect}
            />
          </label>

          <p className="mt-5 text-xs text-gray-400">
            Supported format: PDF
          </p>
        </div>
      ) : (
        // --------------------------------------------------
        // PDF EDITOR
        // --------------------------------------------------

        <EditorCanvas
          elements={elements.filter(
            (element) =>
              element.pageNumber ===
              currentPage,
          )}
          currentPage={currentPage}
          onAddElement={onAddElement}
          selectedElementId={
            selectedElementId
          }
          activeTool={activeTool}
          scale={scale}
          pageSize={pageSize}
          onSelect={onSelectElement}
          onDelete={onDeleteElement}
          onAddText={onAddText}
          onUpdateElement={
            onUpdateElement
          }
          pendingSignatureSrc={pendingSignatureSrc}
          onPlaceSignature={onPlaceSignature}
          onPlaceTick={onPlaceTick}
          selectedPdfText={
            selectedPdfText
          }
          onSelectPdfText={
            onSelectPdfText
          }
          onRemovePdfText={
            onRemovePdfText
          }
          eraserColor={eraserColor}
          onPdfCopyRegionChange={onPdfCopyRegionChange}
        >
          <PdfViewer
            pdf={pdf}
            currentPage={
              currentPage
            }
            ocrActionRef={ocrActionRef}
            scale={scale}
            removedPdfTexts={
              removedPdfTexts
            }
            editedTexts={
              editedTexts
            }
            selectedPdfText={
              selectedPdfText
            }
            onSelectText={
              onSelectPdfText
            }
            onEditPdfText={
              onEditPdfText
            }
            onRemovePdfText={
              onRemovePdfText
            }
            onPageSizeChange={
              handlePageSizeChange
            }
            ocrWords={ocrWords}
            selectedOcrWord={selectedOcrWord}
            editedOcrWords={editedOcrWords}
            removedOcrWords={removedOcrWords}
            onRecognizedOcrWords={onRecognizedOcrWords}
            onSelectOcrWord={onSelectOcrWord}
            onEditOcrWord={onEditOcrWord}
            onRemoveOcrWord={onRemoveOcrWord}
            regionCaptureRef={regionCaptureRef}
            activeTool={activeTool}
            selectedPdfTexts={selectedPdfTexts}
            onSelectPdfTexts={onSelectPdfTexts}
            regionExtractRef={regionExtractRef}
            regionBackgroundCaptureRef={regionBackgroundCaptureRef}
          />
        </EditorCanvas>
      )}
    </main>
  );
}

export default EditorWorkspace;