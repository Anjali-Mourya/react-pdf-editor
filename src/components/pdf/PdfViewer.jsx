import { useEffect, useRef, useState } from "react";
import PdfPage from "./PdfPage";
import PdfTextLayer from "./PdfTextLayer";
import { recognizePageText } from "../../services/pdf/ocrService";

function PdfViewer({
  pdf,
  currentPage,
  scale,
  removedPdfTexts = [],
  editedTexts = [],
  selectedPdfText,
  onSelectText,
  onEditPdfText,
  onRemovePdfText,
  ocrActionRef,
  regionCaptureRef,
  // OCR props
  ocrWords: savedOcrWords = [],
  selectedOcrWord,
  editedOcrWords = [],
  removedOcrWords = [],
  onRecognizedOcrWords,
  onSelectOcrWord,
  onEditOcrWord,
  onRemoveOcrWord,
  
}) {
  const [page, setPage] = useState(null);
  const [localOcrWords, setLocalOcrWords] = useState([]);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrError, setOcrError] = useState("");
  const [editingWordId, setEditingWordId] = useState(null);
  const [editingValue, setEditingValue] = useState("");
  const skipBlurSaveRef = useRef(false);
  const [pageBackgroundCanvas, setPageBackgroundCanvas] =
    useState(null);

    
  // Render the original PDF page at high resolution
  // and crop the selected region without enlarging a
  // low-resolution screenshot.
  useEffect(() => {
    if (!regionCaptureRef) return;

    const captureRegion = async ({
      x,
      y,
      width,
      height,
      pageNumber,
    }) => {
      if (!page) {
        throw new Error("The PDF page is not ready.");
      }

      if (pageNumber !== currentPage) {
        throw new Error(
          "The selected region is not on the current page."
        );
      }

      if (
        !Number.isFinite(x) ||
        !Number.isFinite(y) ||
        !Number.isFinite(width) ||
        !Number.isFinite(height) ||
        width <= 0 ||
        height <= 0
      ) {
        throw new Error("Please select a valid region.");
      }

      // Increase this value for sharper copied content.
      // 4 means four times the PDF's base render resolution.
      const captureScale = 4;

      const baseViewport = page.getViewport({
        scale: 1,
      });

      const captureViewport = page.getViewport({
        scale: captureScale,
      });

      // Use the actual viewport ratios instead of assuming
      // the zoom level and render scale are interchangeable.
      const ratioX =
        captureViewport.width / baseViewport.width;

      const ratioY =
        captureViewport.height / baseViewport.height;

      const sourceCanvas = document.createElement("canvas");

      sourceCanvas.width = Math.ceil(captureViewport.width);
      sourceCanvas.height = Math.ceil(captureViewport.height);

      const context = sourceCanvas.getContext("2d");

      if (!context) {
        throw new Error("Could not create the capture canvas.");
      }

      let renderTask;

      try {
        renderTask = page.render({
          canvasContext: context,
          viewport: captureViewport,
        });

        await renderTask.promise;

        const left = Math.max(
          0,
          Math.floor(x * ratioX)
        );

        const top = Math.max(
          0,
          Math.floor(y * ratioY)
        );

        const right = Math.min(
          sourceCanvas.width,
          Math.ceil((x + width) * ratioX)
        );

        const bottom = Math.min(
          sourceCanvas.height,
          Math.ceil((y + height) * ratioY)
        );

        const cropWidth = right - left;
        const cropHeight = bottom - top;

        if (cropWidth <= 0 || cropHeight <= 0) {
          throw new Error(
            "The selected region is outside the PDF page."
          );
        }

        const outputCanvas = document.createElement("canvas");

        outputCanvas.width = cropWidth;
        outputCanvas.height = cropHeight;

        const outputContext = outputCanvas.getContext("2d");

        if (!outputContext) {
          throw new Error("Could not create the cropped image.");
        }

        outputContext.drawImage(
          sourceCanvas,
          left,
          top,
          cropWidth,
          cropHeight,
          0,
          0,
          cropWidth,
          cropHeight
        );

        return outputCanvas.toDataURL("image/png");
      } finally {
        try {
          renderTask?.cancel();
        } catch {
          // The render may already have completed.
        }

        sourceCanvas.width = 0;
        sourceCanvas.height = 0;
      }
    };

    regionCaptureRef.current = captureRegion;

    return () => {
      if (regionCaptureRef.current === captureRegion) {
        regionCaptureRef.current = null;
      }
    };
  }, [page, currentPage, regionCaptureRef]);

  useEffect(() => {
    let cancelled = false;

    async function loadPage() {
      setPage(null);
      setLocalOcrWords([]);
      setOcrError("");
      setEditingWordId(null);
      setPageBackgroundCanvas(null);

      if (!pdf) return;

      try {
        const loadedPage = await pdf.getPage(currentPage);

        if (!cancelled) {
          setPage(loadedPage);
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Unable to load PDF page:", error);
          setPage(null);
        }
      }
    }

    loadPage();

    return () => {
      cancelled = true;
    };
  }, [pdf, currentPage]);

  // Render a copy of the page for background color sampling.
  useEffect(() => {
    if (!page) return;

    let cancelled = false;
    let renderTask;

    async function createBackgroundCanvas() {
      try {
        const viewport = page.getViewport({ scale: 2 });
        const canvas = document.createElement("canvas");

        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);

        const context = canvas.getContext("2d");

        if (!context) return;

        renderTask = page.render({
          canvasContext: context,
          viewport,
        });

        await renderTask.promise;

        if (!cancelled) {
          setPageBackgroundCanvas(canvas);
        }
      } catch (error) {
        if (!cancelled && error?.name !== "RenderingCancelledException") {
          console.error("Unable to prepare background sampling:", error);
        }
      }
    }

    createBackgroundCanvas();

    return () => {
      cancelled = true;

      try {
        renderTask?.cancel();
      } catch {
        // Rendering may already have finished.
      }
    };
  }, [page]);

  const handleRecognizeText = async () => {
    if (!page || ocrLoading) return;

    setOcrLoading(true);
    setOcrError("");
    setLocalOcrWords([]);

    let renderTask;

    try {
      const ocrScale = 2;
      const viewport = page.getViewport({ scale: ocrScale });
      const canvas = document.createElement("canvas");

      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);

      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Unable to create the OCR canvas.");
      }

      renderTask = page.render({
        canvasContext: context,
        viewport,
      });

      await renderTask.promise;

      const words = await recognizePageText(canvas);

      const recognizedWords = words.map((word) => ({
        ...word,
        pageNumber: currentPage,
        sourceWidth: canvas.width,
        sourceHeight: canvas.height,
      }));

      setLocalOcrWords(recognizedWords);
     onRecognizedOcrWords?.(
  recognizedWords,
  currentPage
);
    } catch (error) {
      console.error("OCR failed:", error);

      setOcrError(
        error?.message || "Unable to recognize text on this page."
      );
    } finally {
      setOcrLoading(false);
    }
  };

  // Keep the OCR button connected to the parent component.
  if (ocrActionRef) {
    ocrActionRef.current = handleRecognizeText;
  }

  if (!pdf) return null;

  if (!page) {
    return (
      <div className="flex items-center justify-center">
        <p className="text-sm text-gray-500">Loading page...</p>
      </div>
    );
  }

  const displayViewport = page.getViewport({ scale });

  // Prefer stored OCR results when available.
  const currentWords =
    savedOcrWords.length > 0 ? savedOcrWords : localOcrWords;

  // Use the latest edited text immediately in the preview.
  const currentEditedWords = currentWords.map((word) => {
    const edited = editedOcrWords.find(
      (item) => item.id === word.id
    );

    return edited ? { ...word, text: edited.text } : word;
  });


const pageWords = currentEditedWords.filter(
  (word) => word.pageNumber === currentPage
);

const visibleWords = pageWords.filter(
  (word) =>
    !removedOcrWords.some((removed) => removed.id === word.id)
);

  // Sample the existing page background near the OCR word.
  const getBackgroundColor = (word, factorX, factorY) => {
    if (!pageBackgroundCanvas) return "#ffffff";

    try {
      const context = pageBackgroundCanvas.getContext("2d");

      if (!context) return "#ffffff";

      const sampleX = Math.round(
        (word.x + word.width / 2) *
          (pageBackgroundCanvas.width / word.sourceWidth)
      );

      const sampleY = Math.round(
        (word.y + word.height / 2) *
          (pageBackgroundCanvas.height / word.sourceHeight)
      );

      const x = Math.max(
        0,
        Math.min(pageBackgroundCanvas.width - 1, sampleX)
      );

      const y = Math.max(
        0,
        Math.min(pageBackgroundCanvas.height - 1, sampleY)
      );

      const pixel = context.getImageData(x, y, 1, 1).data;

      return `rgb(${pixel[0]}, ${pixel[1]}, ${pixel[2]})`;
    } catch {
      return "#ffffff";
    }
  };

  const startEditing = (word) => {
    onSelectOcrWord?.(word);
    setEditingWordId(word.id);
    setEditingValue(word.text);
  };

 const saveEditing = () => {
  if (skipBlurSaveRef.current) {
    skipBlurSaveRef.current = false;
    return;
  }

  if (editingWordId && editingValue.trim()) {
    onEditOcrWord?.(
      editingWordId,
      editingValue.trim()
    );
  }

  setEditingWordId(null);
  setEditingValue("");
};

  return (
    <div className="flex flex-col items-start gap-2">
      {ocrLoading && (
        <div className="text-xs text-amber-700">
          Recognizing text...
        </div>
      )}

      <div className="relative inline-block">
        <PdfPage page={page} scale={scale} />

        <PdfTextLayer
          page={page}
          scale={scale}
          removedPdfTexts={removedPdfTexts}
          editedTexts={editedTexts}
          selectedPdfText={selectedPdfText}
          onSelectText={onSelectText}
          onEditPdfText={onEditPdfText}
          onRemovePdfText={onRemovePdfText}
        />

        {ocrError && (
          <div className="absolute left-2 right-2 top-2 z-40 rounded bg-red-50 p-2 text-xs text-red-700 shadow">
            {ocrError}
          </div>
        )}

        {visibleWords.length > 0 && (
          <div
            className="absolute inset-0 z-60"
            style={{
              width: displayViewport.width,
              height: displayViewport.height,
              pointerEvents: "none",
            }}
          >
            {visibleWords.map((word) => {
              const factorX =
                displayViewport.width / word.sourceWidth;

              const factorY =
                displayViewport.height / word.sourceHeight;

              const isSelected =
                selectedOcrWord?.id === word.id;

              const isEditing = editingWordId === word.id;

              const isEdited = editedOcrWords.some(
                (item) => item.id === word.id
              );
const isRemoved = removedOcrWords.some(
  (item) => item.id === word.id
);const backgroundColor =
  isEdited || isRemoved
    ? getBackgroundColor(word, factorX, factorY)
    : "transparent";

              return (
                <div
                  key={word.id}
                  className={`absolute overflow-visible ${
                    isSelected
                      ? "border-2 border-blue-500"
                      : "border border-transparent"
                  }`}
                  style={{
                    left: word.x * factorX,
                    top: word.y * factorY,
                    width: Math.max(word.width * factorX, 4),
                    height: Math.max(word.height * factorY, 8),
                    pointerEvents: "auto",
                    cursor: "text",
                    backgroundColor,
                    
                  }}
                  title={`${word.text} (${Math.round(
                    word.confidence
                  )}% confidence)`}
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    onSelectOcrWord?.(word);
                  }}
                  onDoubleClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    startEditing(word);
                  }}
                >
                 {isRemoved ? null : isEditing ? (
                    <input
                      autoFocus
                      value={editingValue}
                      onChange={(event) =>
                        setEditingValue(event.target.value)
                      }
                      onBlur={saveEditing}
                      onKeyDown={(event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    event.currentTarget.blur();
  }

  if (event.key === "Escape") {
    event.preventDefault();
    skipBlurSaveRef.current = true;
    setEditingWordId(null);
    setEditingValue("");
  }
}}
                      className="absolute left-0 top-0 z-50 min-w-20 border border-blue-500 bg-white px-1 text-sm text-gray-900 shadow"
                      style={{
                        width: Math.max(word.width * factorX, 40),
                        minHeight: Math.max(
                          word.height * factorY,
                          22
                        ),
                      }}
                    />
                  ) : isEdited ? (
                    <span
                      className="absolute inset-0 flex items-center overflow-visible whitespace-nowrap text-black"
                      style={{
                       fontSize: Math.max(
  6,
  word.height * factorY * 0.68
),
                        lineHeight: 1,
                        backgroundColor: "transparent",
                        zIndex: isSelected ? 1000 : 1,
                      }}
                    >
                      {word.text}
                    </span>
                  ) : (
                    <span className="invisible select-none">
                      {word.text}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {selectedOcrWord &&
        selectedOcrWord.pageNumber === currentPage &&
        !removedOcrWords.some(
          (word) => word.id === selectedOcrWord.id
        ) && (
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-gray-200 bg-white p-2 shadow-sm">
            <span className="max-w-48 truncate text-sm text-gray-700">
              Selected: <strong>{selectedOcrWord.text}</strong>
            </span>

            <button
              type="button"
              className="rounded bg-blue-600 px-3 py-1.5 text-xs text-white hover:bg-blue-700"
              onClick={() => startEditing(selectedOcrWord)}
            >
              Edit
            </button>

            <button
              type="button"
              className="rounded bg-red-600 px-3 py-1.5 text-xs text-white hover:bg-red-700"
              onClick={() =>
                onRemoveOcrWord?.(selectedOcrWord.id)
              }
            >
              Delete
            </button>
          </div>
        )}
    </div>
  );
}

export default PdfViewer;