import { useCallback, useEffect, useRef, useState } from "react";

function useEditorStore() {
  // --------------------------------------------------
  // EDITOR ELEMENTS
  // --------------------------------------------------

  const [elements, setElements] = useState([]);
  const [ocrWords, setOcrWords] = useState([]);
  const [selectedOcrWord, setSelectedOcrWord] = useState(null);
  const [editedOcrWords, setEditedOcrWords] = useState([]);
  const [removedOcrWords, setRemovedOcrWords] = useState([]);
  const [copiedElement, setCopiedElement] = useState(null);


  const [, setHistoryVersion] = useState(0);

  const refreshHistory = useCallback(() => {
    setHistoryVersion((version) => version + 1);
  }, []);

  const historyTimerRef = useRef(null);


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
  // UNDO / REDO HISTORY
  // --------------------------------------------------

  const elementsRef = useRef(elements);
  // Keeps each PDF's editing session separate.
const sessionsRef = useRef(new Map());
  const pastRef = useRef([]);
  const futureRef = useRef([]);
  const lastUpdatedElementIdRef = useRef(null);

  useEffect(() => {
    elementsRef.current = elements;
  }, [elements]);


  useEffect(() => {
    return () => {
      if (historyTimerRef.current) {
        clearTimeout(historyTimerRef.current);
      }
    };
  }, []);
 
  // --------------------------------------------------
  // COMPLETE UNDO / REDO HISTORY
  // --------------------------------------------------

  const createHistorySnapshot = useCallback(() => ({
    elements: [...elementsRef.current],
    editedTexts: [...editedTexts],
    removedPdfTexts: [...removedPdfTexts],
    editedOcrWords: [...editedOcrWords],
    removedOcrWords: [...removedOcrWords],
  }), [
    editedTexts,
    removedPdfTexts,
    editedOcrWords,
    removedOcrWords,
  ]);

  const pushHistorySnapshot = useCallback(() => {
    pastRef.current = [
      ...pastRef.current.slice(-99),
      createHistorySnapshot(),
    ];

    futureRef.current = [];
    lastUpdatedElementIdRef.current = null;

    refreshHistory();
  }, [createHistorySnapshot, refreshHistory]);

  // --------------------------------------------------
  // UPDATE ELEMENTS WITH HISTORY
  // --------------------------------------------------

  const commitElements = useCallback(
    (updater, groupByElement = false, elementId = null) => {
      const previous = elementsRef.current;

      const next =
        typeof updater === "function"
          ? updater(previous)
          : updater;

      if (next === previous) return;

      const shouldSaveHistory =
        !groupByElement ||
        lastUpdatedElementIdRef.current !== elementId;

      if (shouldSaveHistory) {
        pushHistorySnapshot();
      }

      lastUpdatedElementIdRef.current = groupByElement
        ? elementId
        : null;

      if (historyTimerRef.current) {
        clearTimeout(historyTimerRef.current);
        historyTimerRef.current = null;
      }

      if (groupByElement) {
        historyTimerRef.current = setTimeout(() => {
          lastUpdatedElementIdRef.current = null;
          historyTimerRef.current = null;
        }, 500);
      }

      elementsRef.current = next;
      setElements(next);
      refreshHistory();
    },
    [pushHistorySnapshot, refreshHistory]
  );




  // --------------------------------------------------
  // ADD ELEMENT
  // --------------------------------------------------

  const addElement = useCallback((element) => {
    commitElements((previous) => [...previous, element]);

    setSelectedElementId(element.id);
    setSelectedPdfText(null);
    setSelectedOcrWord(null);
  }, [commitElements]);

  const getSession = (documentId) => {
  return sessionsRef.current.get(documentId) ?? null;
};


  // --------------------------------------------------
  // UPDATE ELEMENT
  // --------------------------------------------------

  const updateElement = useCallback((id, updates) => {
    commitElements(
      (previous) => {
        const current = previous.find((element) => element.id === id);

        if (!current) return previous;

        return previous.map((element) =>
          element.id === id
            ? { ...element, ...updates }
            : element
        );
      },
      true,
      id
    );
  }, [commitElements]);

  // --------------------------------------------------
  // DELETE ELEMENT
  // --------------------------------------------------

  const deleteElement = useCallback((id) => {
    commitElements((previous) => {
      const exists = previous.some((element) => element.id === id);

      if (!exists) return previous;

      return previous.filter((element) => element.id !== id);
    });

    setSelectedElementId((previous) =>
      previous === id ? null : previous
    );
  }, [commitElements]);

  // --------------------------------------------------
  // UNDO
  // --------------------------------------------------



  const undo = useCallback(() => {
    if (pastRef.current.length === 0) return;

    if (historyTimerRef.current) {
      clearTimeout(historyTimerRef.current);
      historyTimerRef.current = null;
    }

    const previous = pastRef.current.pop();

    futureRef.current = [
      ...futureRef.current,
      createHistorySnapshot(),
    ];

    elementsRef.current = [...previous.elements];

    setElements([...previous.elements]);
    setEditedTexts([...previous.editedTexts]);
    setRemovedPdfTexts([...previous.removedPdfTexts]);
    setEditedOcrWords([...previous.editedOcrWords]);
    setRemovedOcrWords([...previous.removedOcrWords]);

    lastUpdatedElementIdRef.current = null;

    setSelectedElementId((selectedId) =>
      previous.elements.some((element) => element.id === selectedId)
        ? selectedId
        : null
    );

    refreshHistory();
  }, [createHistorySnapshot, refreshHistory]);


  // --------------------------------------------------
  // REDO
  // --------------------------------------------------

  const redo = useCallback(() => {
    if (futureRef.current.length === 0) return;

    if (historyTimerRef.current) {
      clearTimeout(historyTimerRef.current);
      historyTimerRef.current = null;
    }

    const next = futureRef.current.pop();

    pastRef.current = [
      ...pastRef.current,
      createHistorySnapshot(),
    ];

    elementsRef.current = [...next.elements];

    setElements([...next.elements]);
    setEditedTexts([...next.editedTexts]);
    setRemovedPdfTexts([...next.removedPdfTexts]);
    setEditedOcrWords([...next.editedOcrWords]);
    setRemovedOcrWords([...next.removedOcrWords]);

    lastUpdatedElementIdRef.current = null;

    setSelectedElementId((selectedId) =>
      next.elements.some((element) => element.id === selectedId)
        ? selectedId
        : null
    );

    refreshHistory();
  }, [createHistorySnapshot, refreshHistory]);

  // --------------------------------------------------
  // UNDO / REDO AVAILABILITY
  // --------------------------------------------------
  const canUndo = pastRef.current.length > 0;
  const canRedo = futureRef.current.length > 0;

  // COPY ELEMENT
  const copyElement = useCallback(
    (id = selectedElementId) => {
      const element = elements.find((item) => item.id === id);
      if (!element) return;

      setCopiedElement({
        ...element,
        style: element.style ? { ...element.style } : element.style,
        crop: element.crop ? { ...element.crop } : element.crop,
      });
    },
    [elements, selectedElementId]
  );

  // PASTE ELEMENT
  const pasteElement = useCallback(
    (pageNumber) => {
      if (!copiedElement) return;

      const id =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random()}`;

      const newElement = {
        ...copiedElement,
        id,
        pageNumber: pageNumber ?? copiedElement.pageNumber,
        x: (copiedElement.x ?? 0) + 20,
        y: (copiedElement.y ?? 0) + 20,
        style: copiedElement.style
          ? { ...copiedElement.style }
          : copiedElement.style,
        crop: copiedElement.crop
          ? { ...copiedElement.crop }
          : copiedElement.crop,
      };

      addElement(newElement);
    },
    [copiedElement, addElement]
  );

  // CUT ELEMENT
  const cutElement = useCallback(
    (id = selectedElementId) => {
      const element = elements.find((item) => item.id === id);
      if (!element) return;

      setCopiedElement({
        ...element,
        style: element.style ? { ...element.style } : element.style,
        crop: element.crop ? { ...element.crop } : element.crop,
      });

      deleteElement(id);
    },
    [elements, selectedElementId, deleteElement]
  );

  // DUPLICATE ELEMENT
  const duplicateElement = useCallback(
    (id = selectedElementId) => {
      const element = elements.find((item) => item.id === id);
      if (!element) return;

      const newId =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random()}`;

      addElement({
        ...element,
        id: newId,
        x: (element.x ?? 0) + 20,
        y: (element.y ?? 0) + 20,
        style: element.style ? { ...element.style } : element.style,
        crop: element.crop ? { ...element.crop } : element.crop,
      });
    },
    [elements, selectedElementId, addElement]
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
      const existing = editedTexts.find(
        (item) => item.id === textId
      );

      const selected =
        selectedPdfText?.id === textId
          ? selectedPdfText
          : null;

      if (!existing && !selected) return;

      const currentText = existing?.text ?? selected?.text;

      if (currentText === newText) return;

      // Save the complete previous state.
      pushHistorySnapshot();

      setEditedTexts((previous) => {
        const alreadyEdited = previous.find(
          (item) => item.id === textId
        );

        if (alreadyEdited) {
          return previous.map((item) =>
            item.id === textId
              ? { ...item, text: newText }
              : item
          );
        }

        return [
          ...previous,
          {
            ...selected,
            text: newText,
          },
        ];
      });

      setSelectedPdfText((previous) => {
        if (!previous || previous.id !== textId) {
          return previous;
        }

        return {
          ...previous,
          text: newText,
        };
      });
    },
    [selectedPdfText, editedTexts, pushHistorySnapshot]
  );



  // --------------------------------------------------
  // REMOVE PDF TEXT
  // --------------------------------------------------

  const removePdfText = useCallback(
    (textId) => {
      if (
        !selectedPdfText ||
        selectedPdfText.id !== textId
      ) {
        return;
      }

      // Save the complete previous state.
      pushHistorySnapshot();

      setRemovedPdfTexts((previous) => {
        const alreadyRemoved = previous.some(
          (item) => item.id === textId
        );

        if (alreadyRemoved) return previous;

        return [
          ...previous,
          { ...selectedPdfText },
        ];
      });

      // Remove its edited version if one exists.
      setEditedTexts((previous) =>
        previous.filter((item) => item.id !== textId)
      );

      setSelectedPdfText(null);
    },
    [selectedPdfText, pushHistorySnapshot]
  );

  // --------------------------------------------------
  // SAVE RECOGNIZED OCR WORDS
  // --------------------------------------------------

  // SAVE RECOGNIZED OCR WORDS
  const setRecognizedOcrWords = useCallback(
    (words, pageNumber) => {
      setOcrWords((previous) => [
        ...previous.filter(
          (word) => word.pageNumber !== pageNumber
        ),
        ...words,
      ]);

      // Reset edits and deletions only for this page.
      setEditedOcrWords((previous) =>
        previous.filter(
          (word) => word.pageNumber !== pageNumber
        )
      );

      setRemovedOcrWords((previous) =>
        previous.filter(
          (word) => word.pageNumber !== pageNumber
        )
      );

      setSelectedOcrWord((previous) =>
        previous?.pageNumber === pageNumber
          ? null
          : previous
      );
    },
    []
  );


  // --------------------------------------------------
  // SELECT OCR WORD
  // --------------------------------------------------
  const selectOcrWord = useCallback((word) => {
    if (word) {
      const isRemoved = removedOcrWords.some(
        (item) => item.id === word.id
      );

      if (isRemoved) return;
    }

    setSelectedOcrWord(word);
    setSelectedPdfText(null);
    setSelectedElementId(null);
  }, [removedOcrWords]);


  // --------------------------------------------------
  // EDIT OCR WORD
  // --------------------------------------------------

  const editOcrWord = useCallback((wordId, newText) => {
    const original = ocrWords.find(
      (word) => word.id === wordId
    );

    if (!original) return;

    const existing = editedOcrWords.find(
      (word) => word.id === wordId
    );

    const isRemoved = removedOcrWords.some(
      (word) => word.id === wordId
    );

    if (existing?.text === newText && !isRemoved) return;

    // Save the complete previous state.
    pushHistorySnapshot();

    setRemovedOcrWords((previous) =>
      previous.filter((word) => word.id !== wordId)
    );

    setEditedOcrWords((previous) => {
      const alreadyEdited = previous.find(
        (item) => item.id === wordId
      );

      if (alreadyEdited) {
        return previous.map((item) =>
          item.id === wordId
            ? { ...item, text: newText }
            : item
        );
      }

      return [
        ...previous,
        { ...original, text: newText },
      ];
    });

    setSelectedOcrWord((previous) =>
      previous?.id === wordId
        ? { ...previous, text: newText }
        : previous
    );
  }, [
    ocrWords,
    editedOcrWords,
    removedOcrWords,
    pushHistorySnapshot,
  ]);


  // --------------------------------------------------
  // REMOVE OCR WORD
  // --------------------------------------------------

  const removeOcrWord = useCallback((wordId) => {
    const original = ocrWords.find(
      (word) => word.id === wordId
    );

    if (!original) return;

    const alreadyRemoved = removedOcrWords.some(
      (word) => word.id === wordId
    );

    if (alreadyRemoved) return;

    // Save the complete previous state.
    pushHistorySnapshot();

    setRemovedOcrWords((previous) => [
      ...previous,
      original,
    ]);

    setEditedOcrWords((previous) =>
      previous.filter((word) => word.id !== wordId)
    );

    setSelectedOcrWord((previous) =>
      previous?.id === wordId ? null : previous
    );
  }, [
    ocrWords,
    removedOcrWords,
    pushHistorySnapshot,
  ]);


  // --------------------------------------------------
  // CLEAR SELECTION
  // --------------------------------------------------

  const clearSelection = useCallback(() => {
    setSelectedElementId(null);
    setSelectedPdfText(null);
    setSelectedOcrWord(null);
  }, []);


  
const resetEditor = useCallback(() => {
  if (historyTimerRef.current) {
    clearTimeout(historyTimerRef.current);
    historyTimerRef.current = null;
  }

  pastRef.current = [];
  futureRef.current = [];
  lastUpdatedElementIdRef.current = null;

  elementsRef.current = [];
  setElements([]);
  setSelectedElementId(null);
  setActiveTool("select");

  setSelectedPdfText(null);
  setRemovedPdfTexts([]);
  setEditedTexts([]);

  setOcrWords([]);
  setSelectedOcrWord(null);
  setEditedOcrWords([]);
  setRemovedOcrWords([]);

  setCopiedElement(null);

  refreshHistory();
}, [refreshHistory]);



  // --------------------------------------------------
  // SAVE CURRENT DOCUMENT SESSION
  // --------------------------------------------------
  const saveSession = useCallback((documentId) => {
    if (!documentId) return;

    if (historyTimerRef.current) {
      clearTimeout(historyTimerRef.current);
      historyTimerRef.current = null;
    }

    lastUpdatedElementIdRef.current = null;

    sessionsRef.current.set(documentId, {
      elements: [...elementsRef.current],
      past: [...pastRef.current],
      future: [...futureRef.current],

      selectedElementId,
      activeTool,
      selectedPdfText,
      removedPdfTexts: [...removedPdfTexts],
      editedTexts: [...editedTexts],

      ocrWords: [...ocrWords],
      selectedOcrWord,
      editedOcrWords: [...editedOcrWords],
      removedOcrWords: [...removedOcrWords],

      copiedElement,
    });
  }, [
    selectedElementId,
    activeTool,
    selectedPdfText,
    removedPdfTexts,
    editedTexts,
    ocrWords,
    selectedOcrWord,
    editedOcrWords,
    removedOcrWords,
    copiedElement,
  ]);

  // --------------------------------------------------
  // RESTORE A DOCUMENT SESSION
  // --------------------------------------------------
 
const loadSession = useCallback((documentId) => {
  if (historyTimerRef.current) {
    clearTimeout(historyTimerRef.current);
    historyTimerRef.current = null;
  }

  const session = sessionsRef.current.get(documentId);

  // This PDF has not been edited before.
  if (!session) {
    resetEditor();
    return false;
  }

  const restoredElements = [...(session.elements || [])];

  elementsRef.current = restoredElements;

  pastRef.current = [...(session.past || [])];
  futureRef.current = [...(session.future || [])];

  lastUpdatedElementIdRef.current = null;

  setElements(restoredElements);

  setSelectedElementId(session.selectedElementId ?? null);
  setActiveTool(session.activeTool || "select");

  setSelectedPdfText(session.selectedPdfText ?? null);
  setRemovedPdfTexts([...(session.removedPdfTexts || [])]);
  setEditedTexts([...(session.editedTexts || [])]);

  setOcrWords([...(session.ocrWords || [])]);
  setSelectedOcrWord(session.selectedOcrWord ?? null);
  setEditedOcrWords([...(session.editedOcrWords || [])]);
  setRemovedOcrWords([...(session.removedOcrWords || [])]);

  setCopiedElement(session.copiedElement ?? null);

  refreshHistory();

  return true;
}, [resetEditor, refreshHistory]);


const restoreSession = useCallback(
  (documentId, session) => {
    if (!documentId || !session) {
      return false;
    }

    // Store Firebase session against the document ID.
    sessionsRef.current.set(documentId, session);

    // Restore all editing information.
    return loadSession(documentId);
  },
  [loadSession]
);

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
    hasCopiedElement: Boolean(copiedElement),
    // Copy / paste
    copyElement,
    pasteElement,
    cutElement,
    duplicateElement,
    // Undo / redo
    undo,
    redo,
    canUndo,
    canRedo,
    resetEditor,
saveSession,
loadSession,
  getSession,
  restoreSession 
  };
}

export default useEditorStore;