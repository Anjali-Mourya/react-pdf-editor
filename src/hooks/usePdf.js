
import { useCallback, useRef, useState } from "react";
import { loadPdf } from "../services/pdf/pdfLoader";

function createDocumentId() {
  return (
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random()}`
  );
}

function isSameFile(first, second) {
  return (
    first.name === second.name &&
    first.size === second.size &&
    first.lastModified === second.lastModified
  );
}

function usePdf() {
  const [documents, setDocuments] = useState([]);
  const [activeDocumentId, setActiveDocumentId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Keeps the latest document list available to async callbacks.
  const documentsRef = useRef([]);
  const pendingFilesRef = useRef(new Map());

  const activeDocument =
    documents.find((doc) => doc.id === activeDocumentId) ?? null;

  const pdf = activeDocument?.pdf ?? null;
  const file = activeDocument?.file ?? null;

  const openPdf = useCallback(async (selectedFile, preferredDocumentId = null) => {
    if (!selectedFile) return false;

    const isPdf =
      selectedFile.type === "application/pdf" ||
      selectedFile.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      setError("Please select a PDF file.");
      return false;
    }

    setError(null);

    // If this file is already open, activate it instead of adding a duplicate.
    const existingDocument = documentsRef.current.find((doc) =>
      isSameFile(doc.file, selectedFile)
    );

  if (existingDocument) {
  setActiveDocumentId(existingDocument.id);
  return existingDocument.id;
}

    // Avoid loading the same file twice if uploads happen concurrently.
    const fileKey = [
      selectedFile.name,
      selectedFile.size,
      selectedFile.lastModified,
    ].join("::");

    const pendingLoad = pendingFilesRef.current.get(fileKey);

    if (pendingLoad) {
      const result = await pendingLoad;

     if (result) {
  setActiveDocumentId(result.id);
  return result.id;
}
return false;
     
    }

    const loadPromise = (async () => {
      try {
        const loadedPdf = await loadPdf(selectedFile);

        // Check again in case another upload added this file meanwhile.
        const duplicate = documentsRef.current.find((doc) =>
          isSameFile(doc.file, selectedFile)
        );

        if (duplicate) {
          return duplicate;
        }

       const newDocument = {
  id: preferredDocumentId || createDocumentId(),
  file: selectedFile,
  pdf: loadedPdf,
};

        const nextDocuments = [
          ...documentsRef.current,
          newDocument,
        ];

        documentsRef.current = nextDocuments;
        setDocuments(nextDocuments);

        return newDocument;
      } catch (err) {
        console.error("Unable to open PDF:", err);
        return null;
      } finally {
        pendingFilesRef.current.delete(fileKey);
      }
    })();

    pendingFilesRef.current.set(fileKey, loadPromise);
    setLoading(true);

    try {
      
const result = await loadPromise;

if (!result) {
  setError("Unable to open this PDF.");
  return false;
}

setActiveDocumentId(result.id);
return result.id;
      
    } finally {
      setLoading(pendingFilesRef.current.size > 0);
    }
  }, []);

  const selectDocument = useCallback((id) => {
    const exists = documentsRef.current.some(
      (doc) => doc.id === id
    );

    if (!exists) return;

    setActiveDocumentId(id);
    setError(null);
  }, []);

  const closePdf = useCallback(() => {
    documentsRef.current = [];
    pendingFilesRef.current.clear();

    setDocuments([]);
    setActiveDocumentId(null);
    setError(null);
    setLoading(false);
  }, []);

  
const removeDocument = useCallback(
  (documentId) => {
    const remainingDocuments = documents.filter(
      (document) => document.id !== documentId
    );

    setDocuments(remainingDocuments);

    if (activeDocumentId === documentId) {
      setActiveDocumentId(remainingDocuments[0]?.id ?? null);
    }

    setError(null);

    return remainingDocuments[0]?.id ?? null;
  },
  [documents, activeDocumentId]
);

  return {
    documents,
    activeDocumentId,
    activeDocument,
    pdf,
    file,
    loading,
    error,
    openPdf,
    selectDocument,
    closePdf,
    removeDocument,
  };
}

export default usePdf;