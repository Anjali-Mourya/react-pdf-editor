
const DB_NAME = "pdf-editor-signatures";
const DB_VERSION = 1;
const STORE_NAME = "signatures";

function openSignatureDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB is not supported in this browser."));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, {
          keyPath: "id",
        });

        store.createIndex("createdAt", "createdAt");
      }
    };

    request.onsuccess = () => resolve(request.result);

    request.onerror = () => {
      reject(request.error || new Error("Could not open signature storage."));
    };

    request.onblocked = () => {
      reject(new Error("Signature storage upgrade is blocked by another tab."));
    };
  });
}

export async function saveSignature({ name, dataUrl }) {
  if (!name?.trim() || !dataUrl) {
    throw new Error("A signature name and image are required.");
  }

  if (!dataUrl.startsWith("data:image/png;base64,")) {
    throw new Error("The signature must be a PNG image.");
  }

  const db = await openSignatureDB();

  try {
    const signature = {
      id: crypto.randomUUID(),
      name: name.trim(),
      dataUrl,
      createdAt: new Date().toISOString(),
    };

    await new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readwrite");

      transaction.objectStore(STORE_NAME).add(signature);

      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => {
        reject(transaction.error || new Error("Saving signature failed."));
      };
    });

    return signature;
  } finally {
    db.close();
  }
}

export async function getSavedSignatures() {
  const db = await openSignatureDB();

  try {
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readonly");
      const request = transaction.objectStore(STORE_NAME).getAll();

      request.onsuccess = () => {
        const signatures = request.result || [];

        signatures.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );

        resolve(signatures);
      };

      request.onerror = () => reject(request.error);
      transaction.onabort = () => {
        reject(transaction.error || new Error("Could not load signatures."));
      };
    });
  } finally {
    db.close();
  }
}

export async function deleteSavedSignature(id) {
  if (!id) {
    throw new Error("A signature ID is required.");
  }

  const db = await openSignatureDB();

  try {
    await new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readwrite");

      transaction.objectStore(STORE_NAME).delete(id);

      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => {
        reject(transaction.error || new Error("Deleting signature failed."));
      };
    });
  } finally {
    db.close();
  }
}
