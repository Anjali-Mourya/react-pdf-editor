import { useCallback, useState } from "react";

function useEditorStore() {
  // --------------------------------------------------
  // EDITOR ELEMENTS
  // --------------------------------------------------

  const [elements, setElements] = useState([]);
  const [ocrWords, setOcrWords] = useState([]);
const [selectedOcrWord, setSelectedOcrWord] = useState(null);
const [editedOcrWords, setEditedOcrWords] = useState([]);
const [removedOcrWords, setRemovedOcrWords] = useState([]);

  const [
    selectedElementId,
    setSelectedElementId,
  ] = useState(null);

  const [
    activeTool,
    setActiveTool,
  ] = useState("select");

  // --------------------------------------------------
  // PDF TEXT
  // --------------------------------------------------

  const [
    selectedPdfText,
    setSelectedPdfText,
  ] = useState(null);

  const [
    removedPdfTexts,
    setRemovedPdfTexts,
  ] = useState([]);

  // Stores changes made to existing PDF text.
  const [
    editedTexts,
    setEditedTexts,
  ] = useState([]);

  // --------------------------------------------------
  // ADD ELEMENT
  // --------------------------------------------------

  const addElement = useCallback(
    (element) => {
      setElements((previous) => [
        ...previous,
        element,
      ]);

      setSelectedElementId(
        element.id,
      );

      setSelectedPdfText(null);
    },
    [],
  );

  // --------------------------------------------------
  // UPDATE ELEMENT
  // --------------------------------------------------

  const updateElement = useCallback(
    (id, updates) => {
      setElements((previous) =>
        previous.map((element) =>
          element.id === id
            ? {
                ...element,
                ...updates,
              }
            : element,
        ),
      );
    },
    [],
  );

  // --------------------------------------------------
  // DELETE ELEMENT
  // --------------------------------------------------

  const deleteElement = useCallback(
    (id) => {
      setElements((previous) =>
        previous.filter(
          (element) =>
            element.id !== id,
        ),
      );

      setSelectedElementId(
        (previous) =>
          previous === id
            ? null
            : previous,
      );
    },
    [],
  );

  // --------------------------------------------------
  // SELECT PDF TEXT
  // --------------------------------------------------

  const selectPdfText = useCallback(
    (text) => {
      setSelectedPdfText(text);

      // Only clear editor selection
      // when actual PDF text is selected.
      if (text) {
        setSelectedElementId(null);
      }
    },
    [],
  );

  // --------------------------------------------------
  // EDIT PDF TEXT
  // --------------------------------------------------

  const editPdfText = useCallback(
    (textId, newText) => {
      setEditedTexts((previous) => {
        const existing =
          previous.find(
            (item) =>
              item.id === textId,
          );

        // If this PDF text was already edited,
        // update the existing entry.
        if (existing) {
          return previous.map(
            (item) =>
              item.id === textId
                ? {
                    ...item,
                    text: newText,
                  }
                : item,
          );
        }

        // If no PDF text is currently selected,
        // there is nothing to edit.
        if (!selectedPdfText) {
          return previous;
        }

        // First edit of this PDF text.
        return [
          ...previous,
          {
            ...selectedPdfText,
            text: newText,
          },
        ];
      });

      // Also update currently selected
      // PDF text so the UI changes immediately.
      setSelectedPdfText(
        (previous) => {
          if (
            !previous ||
            previous.id !== textId
          ) {
            return previous;
          }

          return {
            ...previous,
            text: newText,
          };
        },
      );
    },
    [selectedPdfText],
  );

  // --------------------------------------------------
  // REMOVE PDF TEXT
  // --------------------------------------------------

  const removePdfText = useCallback(
    (textId) => {
      if (!selectedPdfText) {
        return;
      }

      if (
        selectedPdfText.id !== textId
      ) {
        return;
      }

      // Store the complete PDF text object.
      setRemovedPdfTexts(
        (previous) => {
          const alreadyRemoved =
            previous.some(
              (item) =>
                item.id === textId,
            );

          if (alreadyRemoved) {
            return previous;
          }

          return [
            ...previous,
            {
              ...selectedPdfText,
            },
          ];
        },
      );

      // If it was edited before,
      // remove its edited version.
      setEditedTexts(
        (previous) =>
          previous.filter(
            (item) =>
              item.id !== textId,
          ),
      );

      setSelectedPdfText(null);
    },
    [selectedPdfText],
  );

  // --------------------------------------------------
// SAVE RECOGNIZED OCR WORDS
// --------------------------------------------------

const setRecognizedOcrWords = useCallback((words) => {
  setOcrWords(words);
  setSelectedOcrWord(null);
  setEditedOcrWords([]);
  setRemovedOcrWords([]);
}, []);

// --------------------------------------------------
// SELECT OCR WORD
// --------------------------------------------------

const selectOcrWord = useCallback((word) => {
  setSelectedOcrWord(word);
  setSelectedPdfText(null);
  setSelectedElementId(null);
}, []);

// --------------------------------------------------
// EDIT OCR WORD
// --------------------------------------------------

const editOcrWord = useCallback((wordId, newText) => {
  setEditedOcrWords((previous) => {
    const existing = previous.find((item) => item.id === wordId);

    if (existing) {
      return previous.map((item) =>
        item.id === wordId ? { ...item, text: newText } : item
      );
    }

    const original = ocrWords.find((word) => word.id === wordId);
    if (!original) return previous;

    return [...previous, { ...original, text: newText }];
  });

  setSelectedOcrWord((previous) =>
    previous?.id === wordId ? { ...previous, text: newText } : previous
  );
}, [ocrWords]);

// --------------------------------------------------
// REMOVE OCR WORD
// --------------------------------------------------

const removeOcrWord = useCallback((wordId) => {
  const original = ocrWords.find((word) => word.id === wordId);
  if (!original) return;

  setRemovedOcrWords((previous) =>
    previous.some((word) => word.id === wordId)
      ? previous
      : [...previous, original]
  );

  setEditedOcrWords((previous) =>
    previous.filter((word) => word.id !== wordId)
  );

  setSelectedOcrWord((previous) =>
    previous?.id === wordId ? null : previous
  );
}, [ocrWords]);

  // --------------------------------------------------
  // CLEAR SELECTION
  // --------------------------------------------------

  const clearSelection =
    useCallback(() => {
      setSelectedElementId(null);
      setSelectedPdfText(null);
    }, []);

  // --------------------------------------------------
  // RETURN STORE
  // --------------------------------------------------

  return {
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
  };
}

export default useEditorStore;