
import * as pdfjsLib from "pdfjs-dist";

const OPS = pdfjsLib.OPS;

function isRectanglePath(commands) {
  return (
    commands?.length === 13 &&
    commands[0] === 0 &&
    commands[3] === 1 &&
    commands[6] === 1 &&
    commands[9] === 1 &&
    commands[12] === 4
  );
}

export async function extractPdfDrawings(page, pageNumber) {
  const operatorList = await page.getOperatorList();
  const viewport = page.getViewport({ scale: 1 });

  const extracted = [];
  let nextId = 0;

  for (let i = 0; i < operatorList.fnArray.length; i++) {
    if (operatorList.fnArray[i] !== OPS.constructPath) {
      continue;
    }

    const args = operatorList.argsArray[i];

    // This first version handles even-odd filled paths.
    if (args?.[0] !== OPS.eoFill) continue;

    const commands = args?.[1]?.[0];
    const bounds = args?.[2];

    if (!isRectanglePath(commands) || !bounds || bounds.length < 4) {
      continue;
    }

    const pdfWidth = Math.abs(bounds[2] - bounds[0]);
    const pdfHeight = Math.abs(bounds[3] - bounds[1]);

    // Keep long, thin rectangles that may form table borders.
    const looksLikeBorder =
      (pdfWidth >= 20 && pdfHeight > 0 && pdfHeight <= 3) ||
      (pdfHeight >= 20 && pdfWidth > 0 && pdfWidth <= 3);

    if (!looksLikeBorder) continue;

    const [x1, y1] = viewport.convertToViewportPoint(
      bounds[0],
      bounds[1]
    );

    const [x2, y2] = viewport.convertToViewportPoint(
      bounds[2],
      bounds[3]
    );

    extracted.push({
      id: `pdf-border-${pageNumber}-${nextId++}`,
      type: "shape",
      shape: "rectangle",
      pageNumber,
      x: Math.min(x1, x2),
      y: Math.min(y1, y2),
      width: Math.max(Math.abs(x2 - x1), 1),
      height: Math.max(Math.abs(y2 - y1), 1),
      rotation: 0,
      style: {
        fill: "#111827",
        stroke: "none",
        strokeWidth: 0,
        opacity: 1,
      },
    });
  }

  return extracted;
}
