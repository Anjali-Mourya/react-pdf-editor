
import { deletePdfFile } from "./recentHistoryDB";

const HISTORY_KEY = "pdf-editor-recent-history";
const HISTORY_DAYS = 7;
const HISTORY_DURATION = HISTORY_DAYS * 24 * 60 * 60 * 1000;

function readHistory() {
  try {
    const stored = localStorage.getItem(HISTORY_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error("Unable to read Recent History:", error);
    return [];
  }
}

function writeHistory(history) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}

export async function cleanupExpiredHistory() {
  const history = readHistory();
  const now = Date.now();

  const validHistory = history.filter((item) => {
    const lastUpdated = item.updatedAt || item.createdAt;
    return lastUpdated && now - lastUpdated < HISTORY_DURATION;
  });

  const expiredHistory = history.filter(
    (item) => !validHistory.some((valid) => valid.id === item.id)
  );

  writeHistory(validHistory);

  await Promise.all(
    expiredHistory.map((item) => deletePdfFile(item.id))
  );

  return validHistory;
}

export async function saveRecentHistory(entry) {
  if (!entry?.id) {
    throw new Error("Recent History ID is required.");
  }

  await cleanupExpiredHistory();

  const history = readHistory();
  const now = Date.now();

  const existingIndex = history.findIndex(
    (item) => item.id === entry.id
  );

  const updatedEntry = {
    ...(existingIndex >= 0 ? history[existingIndex] : {}),
    ...entry,
    createdAt:
      existingIndex >= 0
        ? history[existingIndex].createdAt
        : now,
    updatedAt: now,
  };

  const updatedHistory = [
    updatedEntry,
    ...history.filter((item) => item.id !== entry.id),
  ];

  writeHistory(updatedHistory);

  return updatedEntry;
}

export async function getRecentHistory() {
  return cleanupExpiredHistory();
}

export async function deleteRecentHistory(id) {
  if (!id) return false;

  const history = readHistory();
  const updatedHistory = history.filter(
    (item) => item.id !== id
  );

  writeHistory(updatedHistory);

  await deletePdfFile(id);

  return true;
}
