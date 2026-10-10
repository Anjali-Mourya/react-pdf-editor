import { useEffect, useRef, useState } from "react";

function PdfTextLayer({
  page,
  scale,
  removedPdfTexts = [],
  editedTexts = [],
  selectedPdfText,
  onSelectText,
  onEditPdfText,
  onRemovePdfText,
}) {
  const [textItems, setTextItems] = useState([]);
  const [editingTextId, setEditingTextId] =
    useState(null);

  const inputRef = useRef(null);

  /*
   * Load all text items from the current PDF page.
   */
  useEffect(() => {
    let cancelled = false;

    const loadText = async () => {
      if (!page) {
        setTextItems([]);
        return;
      }

      try {
        const content =
          await page.getTextContent();

        if (!cancelled) {
          setTextItems(
            content.items || [],
          );
        }
      } catch (error) {
        if (!cancelled) {
          console.error(
            "Unable to load PDF text:",
            error,
          );

          setTextItems([]);
        }
      }
    };

    loadText();

    return () => {
      cancelled = true;
    };
  }, [page]);

  /*
   * Automatically focus the input when
   * an existing PDF text enters edit mode.
   */
  useEffect(() => {
    if (
      editingTextId &&
      inputRef.current
    ) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingTextId]);

  if (!page) {
    return null;
  }

  const viewport =
    page.getViewport({
      scale,
    });

  /*
   * Finish editing an existing PDF text.
   */
  const finishEditing = (
    textId,
    value,
  ) => {
    const newText = value.trim();

    if (newText) {
      onEditPdfText(
        textId,
        newText,
      );
    }

    setEditingTextId(null);
  };

  return (
    <div
      className="pointer-events-none absolute inset-0"
      style={{
        width: viewport.width,
        height: viewport.height,
      }}
    >
      {textItems.map(
        (item, index) => {
          const originalText =
            item.str?.trim();

          if (!originalText) {
            return null;
          }

          /*
           * Create a stable ID for this
           * text item on this PDF page.
           */
          const textId = `${page.pageNumber}-${index}`;

          /*
           * Check whether this PDF text
           * has been removed.
           */
          const isRemoved =
            removedPdfTexts.some(
              (removedText) =>
                removedText.id ===
                textId,
            );

          /*
           * Check whether this PDF text
           * has been edited.
           */
          const editedText =
            editedTexts.find(
              (text) =>
                text.id === textId,
            );

          const displayedText =
            editedText?.text ||
            originalText;

          /*
           * Convert PDF coordinates into
           * screen/viewport coordinates.
           */
          const [x, y] =
            viewport.convertToViewportPoint(
              item.transform[4],
              item.transform[5],
            );

          /*
           * Calculate the rendered font size
           * from the PDF transformation matrix.
           */
          const fontSize =
            Math.sqrt(
              item.transform[2] **
                2 +
                item.transform[3] **
                  2,
            ) * scale;

          /*
           * Give the text overlay a little
           * extra room so the entire PDF
           * text can be selected/covered.
           */
          const width =
            Math.max(
              item.width * scale,
              fontSize,
            ) + 4;

          const height =
            fontSize * 1.35;

          const top = y - fontSize;

          const isSelected =
            selectedPdfText?.id ===
            textId;

          const isEditing =
            editingTextId === textId;

          /*
           * ------------------------------------------------
           * REMOVED PDF TEXT
           * ------------------------------------------------
           *
           * The original text is still part
           * of the PDF canvas.
           *
           * Therefore we place a white
           * rectangle over it.
           */
          if (isRemoved) {
            return (
              <div
                key={textId}
                className="pointer-events-none absolute bg-white"
                style={{
                  left: x - 2,
                  top,
                  width,
                  height,
                }}
              />
            );
          }

          /*
           * ------------------------------------------------
           * EDITING EXISTING PDF TEXT
           * ------------------------------------------------
           */
          if (isEditing) {
            return (
              <div
                key={textId}
              >
                {/* Cover the original PDF text */}
                <div
                  className="pointer-events-none absolute bg-white"
                  style={{
                    left: x - 2,
                    top,
                    width,
                    height,
                  }}
                />

                {/* Editing input */}
                <input
                  ref={inputRef}
                  type="text"
                  defaultValue={
                    displayedText
                  }
                  className="pointer-events-auto absolute z-50 border-2 border-blue-500 bg-white px-1 text-gray-900 outline-none"
                  style={{
                    left: x - 2,
                    top,
                    width,
                    height,
                    fontSize,
                    lineHeight: 1.1,
                  }}
                  onPointerDown={(
                    event,
                  ) => {
                    event.stopPropagation();
                  }}
                  onClick={(event) => {
                    event.stopPropagation();
                  }}
                  onDoubleClick={(
                    event,
                  ) => {
                    event.stopPropagation();
                  }}
                  onBlur={(event) => {
                    finishEditing(
                      textId,
                      event.target
                        .value,
                    );
                  }}
                  onKeyDown={(event) => {
                    event.stopPropagation();

                    if (
                      event.key ===
                      "Enter"
                    ) {
                      event.preventDefault();

                      finishEditing(
                        textId,
                        event.target
                          .value,
                      );
                    }

                    if (
                      event.key ===
                      "Escape"
                    ) {
                      event.preventDefault();

                      setEditingTextId(
                        null,
                      );
                    }
                  }}
                />
              </div>
            );
          }

          /*
           * ------------------------------------------------
           * NORMAL / EDITED PDF TEXT
           * ------------------------------------------------
           */
          return (
            <div
              key={textId}
              className="absolute"
              style={{
                left: x,
                top,
                width,
                height,
              }}
            >
              {/*
               * If the text was edited, cover
               * the original PDF text first.
               */}
              {editedText && (
                <div
                  className="pointer-events-none absolute bg-white"
                  style={{
                    left: -2,
                    top: 0,
                    width,
                    height,
                  }}
                />
              )}

              {/*
               * Text selection area.
               */}
              <button
                type="button"
                className={`pointer-events-auto absolute inset-0 overflow-visible border p-0 text-left ${
                  isSelected
                    ? "border-blue-500 bg-blue-100/30"
                    : "border-transparent hover:border-blue-400 hover:bg-blue-100/30"
                }`}
                style={{
                  fontSize,
                  lineHeight: 1.1,
                }}
                onPointerDown={(
                  event,
                ) => {
                  event.stopPropagation();
                }}
                onClick={(event) => {
                  event.stopPropagation();

                 
onSelectText({
  id: textId,
  text: displayedText,
  originalText,
  pageNumber: page.pageNumber,

  // Screen coordinates for the editor UI
  x,
  y: top,
  width,
  height,

  // Original PDF coordinates for exporting
  pdfX: item.transform[4],
  pdfY: item.transform[5],
  pdfWidth: item.width,

  // Keep PDF font size separate from screen font size
  pdfFontSize: fontSize / scale,
  pdfHeight: fontSize / scale,

  // Screen font size for UI display only
  fontSize,

  transform: item.transform,
});
                }}
              >
                {editedText ? (
                  <span className="text-gray-900">
                    {displayedText}
                  </span>
                ) : (
                  /*
                   * Keep the HTML text invisible
                   * because the original PDF canvas
                   * already displays the text.
                   */
                  <span className="opacity-0">
                    {originalText}
                  </span>
                )}
              </button>

              {/*
               * ------------------------------------------------
               * TEXT ACTIONS
               * ------------------------------------------------
               *
               * These are outside the text button.
               * This avoids invalid nested buttons.
               */}
              {isSelected && (
                <div
                  className="pointer-events-auto absolute -right-2 -top-8 z-50 flex items-center gap-1"
                  onPointerDown={(
                    event,
                  ) => {
                    event.stopPropagation();
                  }}
                >
                  <button
                    type="button"
                    className="rounded bg-blue-600 px-2 py-1 text-xs font-medium text-white shadow hover:bg-blue-700"
                    onClick={(event) => {
                      event.stopPropagation();

                      setEditingTextId(
                        textId,
                      );
                    }}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="flex h-6 w-6 items-center justify-center rounded bg-red-500 text-sm font-bold text-white shadow hover:bg-red-600"
                    title="Remove PDF text"
                    onClick={(event) => {
                      event.stopPropagation();

                      onRemovePdfText(
                        textId,
                      );

                      setEditingTextId(
                        null,
                      );
                    }}
                  >
                    ×
                  </button>
                </div>
              )}
            </div>
          );
        },
      )}
    </div>
  );
}

export default PdfTextLayer;