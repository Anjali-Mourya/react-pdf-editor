import { useState } from "react";

import PdfViewer from "../pdf/PdfViewer";
import EditorCanvas from "../editor/EditorCanvas";

function EditorWorkspace({
  pdf,
  currentPage,
  scale,
  elements,
  selectedElementId,
  selectedPdfText,
  removedPdfTexts,
  editedTexts,
  activeTool,
  onSelectElement,
  onSelectPdfText,
  onDeleteElement,
  onRemovePdfText,
  onAddText,
  onAddElement,
  onUpdateElement,
    pendingSignatureSrc,
      regionCaptureRef,
  onPlaceSignature,
  onPlaceTick,
  onEditPdfText,
  ocrActionRef,
  ocrWords,
  selectedOcrWord,
  editedOcrWords,
  removedOcrWords,
  onRecognizedOcrWords,
  onSelectOcrWord,
  onEditOcrWord,
  onRemoveOcrWord,
  eraserColor = "#FFFFFF",
}) {
  const [pageSize, setPageSize] =
    useState(null);



  // --------------------------------------------------
  // WORKSPACE BACKGROUND CLICK
  // --------------------------------------------------

  const handleWorkspaceClick = (
    event,
  ) => {
    /*
     * Only the actual gray workspace background
     * should clear the current selection.
     *
     * Clicking the PDF, text, or editor element
     * should not clear the selection.
     */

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

  const handlePageSizeChange = (
    size,
  ) => {
    setPageSize(size);
  };

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <main
      className="flex min-w-0 flex-1 items-center justify-center overflow-auto bg-gray-100 p-8"
      onClick={
        handleWorkspaceClick
      }
    >
      {!pdf ? (
        // --------------------------------------------------
        // EMPTY STATE
        // --------------------------------------------------

        <div className="text-center">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-white text-4xl shadow-sm">
            📄
          </div>

          <h2 className="text-xl font-semibold text-gray-900">
            Open a PDF to start editing
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Upload a PDF document and
            start editing it.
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
          />
        </EditorCanvas>
      )}
    </main>
  );
}

export default EditorWorkspace;