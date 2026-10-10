import { useCallback, useState } from "react";

function useDocumentStore() {
  const [document, setDocument] = useState({
    file: null,
    name: "",
    size: 0,
    type: "",
    isModified: false,
  });

  const setDocumentFile = useCallback(
    (file) => {
      if (!file) {
        setDocument({
          file: null,
          name: "",
          size: 0,
          type: "",
          isModified: false,
        });

        return;
      }

      setDocument({
        file,
        name: file.name || "",
        size: file.size || 0,
        type: file.type || "",
        isModified: false,
      });
    },
    [],
  );

  const markModified = useCallback(
    (modified = true) => {
      setDocument((previous) => ({
        ...previous,
        isModified: modified,
      }));
    },
    [],
  );

  const updateDocument = useCallback(
    (updates) => {
      setDocument((previous) => ({
        ...previous,
        ...updates,
      }));
    },
    [],
  );

  const clearDocument = useCallback(() => {
    setDocument({
      file: null,
      name: "",
      size: 0,
      type: "",
      isModified: false,
    });
  }, []);

  const resetModified = useCallback(() => {
    setDocument((previous) => ({
      ...previous,
      isModified: false,
    }));
  }, []);

  return {
    document,

    setDocumentFile,
    updateDocument,

    markModified,
    resetModified,

    clearDocument,
  };
}

export default useDocumentStore;