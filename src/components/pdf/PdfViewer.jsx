
import { useEffect, useState } from "react";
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

  useEffect(() => {
    let cancelled = false;

    const loadPage = async () => {
      setPage(null);
      setLocalOcrWords([]);
      setOcrError("");
      setEditingWordId(null);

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
    };

    loadPage();

    return () => {
      cancelled = true;
    };
  }, [pdf, currentPage]);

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
      console.log("OCR recognized words:", words);

      const recognizedWords = words.map((word) => ({
        ...word,
        pageNumber: currentPage,
        sourceWidth: canvas.width,
        sourceHeight: canvas.height,
      }));

      setLocalOcrWords(recognizedWords);
      onRecognizedOcrWords?.(recognizedWords);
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

  const currentEditedWords = currentWords.map((word) => {
    const edited = editedOcrWords.find((item) => item.id === word.id);
    return edited ? { ...word, text: edited.text } : word;
  });

  const visibleWords = currentEditedWords.filter(
    (word) =>
      word.pageNumber === currentPage &&
      !removedOcrWords.some((removed) => removed.id === word.id)
  );

  const startEditing = (word) => {
    onSelectOcrWord?.(word);
    setEditingWordId(word.id);
    setEditingValue(word.text);
  };

  const saveEditing = () => {
    if (editingWordId && editingValue.trim()) {
      onEditOcrWord?.(editingWordId, editingValue.trim());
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

              const isSelected = selectedOcrWord?.id === word.id;
              const isEditing = editingWordId === word.id;

              return (
                <div
                  key={word.id}
                  className={`absolute overflow-visible ${
  isSelected
    ? "border-2 border-blue-500 bg-blue-200/20"
    : "border border-transparent bg-transparent"

                  }`}
               style={{
  left: word.x * factorX,
  top: word.y * factorY,
  width: Math.max(word.width * factorX, 4),
  height: Math.max(word.height * factorY, 8),
  pointerEvents: "auto",
  cursor: "text",
}}
                  title={`${word.text} (${Math.round(word.confidence)}% confidence)`}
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
                  {isEditing ? (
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
                          saveEditing();
                        }

                        if (event.key === "Escape") {
                          setEditingWordId(null);
                        }
                      }}
                      className="absolute left-0 top-0 z-50 min-w-20 border border-blue-500 bg-white px-1 text-sm text-gray-900 shadow"
                      style={{
                        minHeight: Math.max(word.height * factorY, 22),
                      }}
                    />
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