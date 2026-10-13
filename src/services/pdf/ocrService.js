
import { createWorker } from "tesseract.js";

let workerPromise = null;

async function getOcrWorker() {
  if (!workerPromise) {
    workerPromise = createWorker("eng").catch((error) => {
      workerPromise = null;
      throw error;
    });
  }

  return workerPromise;
}


export async function recognizePageText(canvas, onProgress) {
  if (!canvas) {
    throw new Error("A rendered PDF page canvas is required.");
  }

  const worker = await getOcrWorker();

  try {
    const { data } = await worker.recognize(canvas, {}, {
      text: true,
      blocks: false,
      hocr: false,
      tsv: true,
      box: false,
      unlv: false,
      osd: false,
    });

    console.log("OCR text:", data.text);
    console.log("OCR TSV:", data.tsv);

    onProgress?.(100);

    if (!data.tsv) {
      throw new Error(
        "Tesseract returned text but no TSV word data."
      );
    }

    
const lines = data.tsv.trim().split(/\r?\n/);

return lines
  .slice(1) // Skip the TSV header row
  .map((line, index) => {
    const cells = line.split("\t");

    // TSV columns:
    // 0 level, 1 page, 2 block, 3 paragraph,
    // 4 line, 5 word, 6 left, 7 top,
    // 8 width, 9 height, 10 confidence, 11 text
    if (Number(cells[0]) !== 5) {
      return null;
    }

    const text = cells.slice(11).join("\t").trim();
    const x = Number(cells[6]);
    const y = Number(cells[7]);
    const width = Number(cells[8]);
    const height = Number(cells[9]);
    const confidence = Number(cells[10]);

    if (
      !text ||
      !Number.isFinite(x) ||
      !Number.isFinite(y) ||
      width <= 0 ||
      height <= 0
    ) {
      return null;
    }

 return {
  id: `ocr-${globalThis.crypto?.randomUUID?.() ??
    `${Date.now()}-${index}`}`,
  text,
  confidence,
  x,
  y,
  width,
  height,
  sourceWidth: canvas.width,
  sourceHeight: canvas.height,
};
  })
  .filter(Boolean);
  } catch (error) {
    console.error("OCR failed:", error);
    throw error;
  }
}
export async function terminateOcrWorker() {
  if (!workerPromise) return;

  const worker = await workerPromise.catch(() => null);
  workerPromise = null;

  if (worker) {
    await worker.terminate();
  }
}