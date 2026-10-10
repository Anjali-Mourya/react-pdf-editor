import { useCallback, useState } from "react";
import { loadPdf } from "../services/pdf/pdfLoader";

function usePdf() {
  const [pdf, setPdf] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const openPdf = useCallback(async (selectedFile) => {
    if (!selectedFile) return;

    if (selectedFile.type !== "application/pdf") {
      setError("Please select a PDF file.");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const loadedPdf = await loadPdf(selectedFile);

      setFile(selectedFile);
      setPdf(loadedPdf);
    } catch (err) {
      console.error(err);
      setError("Unable to open this PDF.");
    } finally {
      setLoading(false);
    }
  }, []);

  const closePdf = useCallback(() => {
    setPdf(null);
    setFile(null);
    setError(null);
  }, []);

  return {
    pdf,
    file,
    loading,
    error,
    openPdf,
    closePdf,
  };
}

export default usePdf;