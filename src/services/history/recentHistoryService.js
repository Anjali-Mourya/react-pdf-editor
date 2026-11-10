
import { auth, db, storage } from "../../firebase";

import {
  signInAnonymously,
  onAuthStateChanged,
} from "firebase/auth";
import {ref,
  get,
  set,
  remove,
  query,
  orderByChild,
  startAt,
  endAt,
} from "firebase/database";

import {
  ref as storageRef,
  uploadBytes,
  getBlob,
  deleteObject,
} from "firebase/storage";



const HISTORY_DAYS = 7;
const HISTORY_PATH = "recentHistory";
const IS_PRODUCTION = import.meta.env.PROD;
// --------------------------------------------------
// GET AUTHENTICATED USER ID
// --------------------------------------------------

export const getUserId = async () => {
  let user = auth.currentUser;

  // Wait until Firebase finishes restoring authentication.
  if (!user) {
    user = await new Promise((resolve, reject) => {
      const unsubscribe = onAuthStateChanged(
        auth,
        (currentUser) => {
          unsubscribe();
          resolve(currentUser);
        },
        (error) => {
          unsubscribe();
          reject(error);
        }
      );
    });
  }

  // Localhost: Automatically sign in anonymously.
  if (!IS_PRODUCTION && !user) {
    const credential = await signInAnonymously(auth);
    user = credential.user;
  }

  // Production: Require existing Phone OTP login.
  if (!user) {
    throw new Error("User is not authenticated.");
  }

  return user.uid;
};
// --------------------------------------------------
// GET USER HISTORY PATH
// --------------------------------------------------

function getHistoryRef(userId) {
  return ref(db, `users/${userId}/${HISTORY_PATH}`);
}
// --------------------------------------------------
// GENERATE STABLE PDF FILE KEY
// --------------------------------------------------

async function generateFileKey(file) {
  const fileBuffer = await file.arrayBuffer();

  const hashBuffer = await crypto.subtle.digest(
    "SHA-256",
    fileBuffer
  );

  const hashArray = Array.from(new Uint8Array(hashBuffer));

  const hash = hashArray
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

  return `pdf_${hash}`;
}

// --------------------------------------------------
// CLEAN OLD HISTORY
// --------------------------------------------------

export async function cleanupOldHistory() {
  const userId = await getUserId();

  const cutoff =
    Date.now() - HISTORY_DAYS * 24 * 60 * 60 * 1000;

  const historyRef = getHistoryRef(userId);

  const oldHistoryQuery = query(
    historyRef,
    orderByChild("updatedAt"),
    endAt(cutoff)
  );

  const snapshot = await get(oldHistoryQuery);

  if (!snapshot.exists()) return;

  const oldItems = snapshot.val();

  for (const [historyId, item] of Object.entries(oldItems)) {
    if (item.storagePath) {
      try {
        await deleteObject(
          storageRef(storage, item.storagePath)
        );
      } catch (error) {
        if (error.code !== "storage/object-not-found") {
          throw error;
        }
      }
    }

    await remove(
      ref(
        db,
        `users/${userId}/${HISTORY_PATH}/${historyId}`
      )
    );
  }
}
export async function saveRecentHistory({
  documentId,
  file,
  session,
}) {
  const userId = await getUserId();

  if (!documentId || !file || !session) {
    throw new Error("Missing PDF history information.");
  }

  const safeSession = JSON.parse(JSON.stringify(session));

  // Generate stable PDF fingerprint
  const fileKey = await generateFileKey(file);

  const historyRootRef = getHistoryRef(userId);

  // Find an existing record for this PDF
  const snapshot = await get(historyRootRef);

  const allHistory = snapshot.exists() ? snapshot.val() : {};

  let existingEntry = Object.entries(allHistory).find(
  ([, item]) => item.fileKey === fileKey
);

// Check older history records that don't have fileKey
if (!existingEntry) {
  const legacyEntries = Object.entries(allHistory).filter(
    ([, item]) =>
      !item.fileKey &&
      item.fileName === file.name &&
      item.fileSize === file.size &&
      item.storagePath
  );

  for (const [historyId, item] of legacyEntries) {
    try {
      const oldPdfBlob = await getBlob(
        storageRef(storage, item.storagePath)
      );

      const oldFileKey = await generateFileKey(oldPdfBlob);

      if (oldFileKey === fileKey) {
        existingEntry = [historyId, item];
        break;
      }
    } catch (error) {
      console.warn("Unable to check old history:", error);
    }
  }
}

  // Reuse existing history ID, otherwise create a new one
  const historyId = existingEntry
    ? existingEntry[0]
    : fileKey;

  const existing = existingEntry
    ? existingEntry[1]
    : null;

  const historyRef = ref(
    db,
    `users/${userId}/${HISTORY_PATH}/${historyId}`
  );

  let storagePath = existing?.storagePath;
  let uploadedNewFile = false;

  // Upload original PDF only once
  if (!storagePath) {
    storagePath =
      `users/${userId}/recentHistory/${historyId}/original.pdf`;

    await uploadBytes(
      storageRef(storage, storagePath),
      file,
      { contentType: "application/pdf" }
    );

    uploadedNewFile = true;
  }

  const now = Date.now();

  const historyData = {
    documentId,
    historyId,
    fileKey,

    fileName: file.name,
    fileSize: file.size,
    fileLastModified: file.lastModified,

    storagePath,

    createdAt: existing?.createdAt ?? now,
    updatedAt: now,

    session: safeSession,
  };

  try {
    await set(historyRef, historyData);
  } catch (error) {
    if (uploadedNewFile) {
      try {
        await deleteObject(
          storageRef(storage, storagePath)
        );
      } catch (cleanupError) {
        console.error("Storage cleanup failed:", cleanupError);
      }
    }

    throw error;
  }

  try {
    await cleanupOldHistory();
  } catch (error) {
    console.error("History cleanup failed:", error);
  }

  return historyData;
}
// --------------------------------------------------
// GET LAST 7 DAYS HISTORY
// --------------------------------------------------

export async function getRecentHistory() {
  const userId = await getUserId();

  await cleanupOldHistory();

  const cutoff =
    Date.now() - HISTORY_DAYS * 24 * 60 * 60 * 1000;

  const historyQuery = query(
    getHistoryRef(userId),
    orderByChild("updatedAt"),
    startAt(cutoff)
  );

  const snapshot = await get(historyQuery);

  if (!snapshot.exists()) return [];

  return Object.entries(snapshot.val())
    .map(([id, data]) => ({
      id,
      ...data,
    }))
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

// --------------------------------------------------
// RESTORE RECENT PDF
// --------------------------------------------------

export async function restoreRecentHistory(historyId) {
  const userId = await getUserId();

  const historyRef = ref(
    db,
    `users/${userId}/${HISTORY_PATH}/${historyId}`
  );

  const snapshot = await get(historyRef);

  if (!snapshot.exists()) {
    throw new Error("Recent PDF history not found.");
  }

  const data = snapshot.val();

  if (!data.storagePath) {
    throw new Error("Original PDF storage path is missing.");
  }

  const pdfRef = storageRef(storage, data.storagePath);

  const blob = await getBlob(pdfRef);

  const file = new File(
    [blob],
    data.fileName || "restored-document.pdf",
    {
      type: "application/pdf",
      lastModified: data.fileLastModified || Date.now(),
    }
  );

  return {
    ...data,

    documentId: data.documentId || historyId,

    session: data.session || null,

    file,
  };
}
// --------------------------------------------------
// DELETE HISTORY
// --------------------------------------------------

export async function deleteRecentHistory(historyId) {
  const userId = await getUserId();

  const historyRef = ref(
    db,
    `users/${userId}/${HISTORY_PATH}/${historyId}`
  );

  const snapshot = await get(historyRef);

  if (!snapshot.exists()) return;

  const data = snapshot.val();

  if (data.storagePath) {
    try {
      await deleteObject(
        storageRef(storage, data.storagePath)
      );
    } catch (error) {
      if (error.code !== "storage/object-not-found") {
        throw error;
      }
    }
  }

  await remove(historyRef);
}
