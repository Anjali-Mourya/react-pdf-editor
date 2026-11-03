
import {
  PDFDocument,
  rgb,
  StandardFonts,
  degrees,
  pushGraphicsState,
  popGraphicsState,
  rectangle,
  clip,
  endPath,
} from "pdf-lib";

// --------------------------------------------------
// Font helpers
// --------------------------------------------------

async function embedEditorFonts(pdfDoc) {
  const [
    regularFont,
    boldFont,
    italicFont,
    boldItalicFont,
  ] = await Promise.all([
    pdfDoc.embedFont(StandardFonts.Helvetica),
    pdfDoc.embedFont(StandardFonts.HelveticaBold),
    pdfDoc.embedFont(StandardFonts.HelveticaOblique),
    pdfDoc.embedFont(StandardFonts.HelveticaBoldOblique),
  ]);

  return {
    regularFont,
    boldFont,
    italicFont,
    boldItalicFont,
  };
}

function getEditorFont(pdfFonts, style = {}) {
  const weight = String(
    style.fontWeight ?? style.weight ?? "400"
  ).toLowerCase();

  const isBold =
    weight === "bold" ||
    (Number.isFinite(Number(weight)) && Number(weight) >= 600);

  const fontStyle = String(
    style.fontStyle ?? "normal"
  ).toLowerCase();

  const isItalic = fontStyle === "italic";

  if (isBold && isItalic) return pdfFonts.boldItalicFont;
  if (isBold) return pdfFonts.boldFont;
  if (isItalic) return pdfFonts.italicFont;

  return pdfFonts.regularFont;
}

// --------------------------------------------------
// Color helper
// --------------------------------------------------

function getColor(value = "#111827") {
  if (typeof value !== "string") {
    return rgb(0.07, 0.09, 0.15);
  }

  const hex = value.trim().replace(/^#/, "");

  if (!/^[0-9a-fA-F]{6}$/.test(hex)) {
    return rgb(0.07, 0.09, 0.15);
  }

  const number = parseInt(hex, 16);

  return rgb(
    ((number >> 16) & 255) / 255,
    ((number >> 8) & 255) / 255,
    (number & 255) / 255
  );
}

function getOcrBackgroundColor(word) {
  const color = word.backgroundColor;

  if (
    typeof color === "string" &&
    /^#[0-9a-fA-F]{6}$/.test(color)
  ) {
    return getColor(color);
  }

  // Fallback for OCR results created before background
  // color sampling was added.
  return rgb(1, 1, 1);
}

function getOpacity(style = {}, element = {}) {
  const value = Number(style.opacity ?? element.opacity ?? 1);

  if (!Number.isFinite(value)) return 1;

  return Math.max(0, Math.min(1, value));
}

// --------------------------------------------------
// Original PDF text bounds
// --------------------------------------------------

function getTextBox(text) {
  const fontSize =
    Number(text.pdfFontSize) ||
    Number(text.pdfHeight) ||
    Number(text.fontSize) ||
    12;

  const x = Number(text.pdfX);
  const baselineY = Number(text.pdfY);
  const width = Number(text.pdfWidth);

  if (
    !Number.isFinite(x) ||
    !Number.isFinite(baselineY) ||
    !Number.isFinite(width) ||
    width <= 0 ||
    !Number.isFinite(fontSize) ||
    fontSize <= 0
  ) {
    return null;
  }

  const height = fontSize * 1.2;

  return {
    x,
    y: baselineY - fontSize * 0.25,
    baselineY,
    width,
    height,
    fontSize,
  };
}
function coverText(page, box) {
  page.drawRectangle({
    x: box.x - 1,
    y: box.y - 1,
    width: box.width + 2,
    height: box.height + 2,
    color: rgb(1, 1, 1),
    borderWidth: 0,
  });

}
// PDF x/y start at bottom-left.
function getOcrPdfBox(page, word) {
  const sourceWidth = Number(word.sourceWidth);
  const sourceHeight = Number(word.sourceHeight);

  if (
    !sourceWidth ||
    !sourceHeight ||
    sourceWidth <= 0 ||
    sourceHeight <= 0
  ) {
    return null;
  }

  const scaleX = page.getWidth() / sourceWidth;
  const scaleY = page.getHeight() / sourceHeight;

  const x = Number(word.x) * scaleX;
  const y =
    page.getHeight() -
    (Number(word.y) + Number(word.height)) * scaleY;

  const width = Number(word.width) * scaleX;
  const height = Number(word.height) * scaleY;

  if (
    ![x, y, width, height].every(Number.isFinite) ||
    width <= 0 ||
    height <= 0
  ) {
    return null;
  }

  return { x, y, width, height };
}

// --------------------------------------------------
// Editor coordinates to PDF coordinates
// --------------------------------------------------

function getPdfPosition(page, element) {
  const pageHeight = page.getHeight();

  const x = Number(element.x);
  const y = Number(element.y);
  const width = Number(element.width);
  const height = Number(element.height);

  return {
    x: Number.isFinite(x) ? x : 0,
    y:
      pageHeight -
      (Number.isFinite(y) ? y : 0) -
      (Number.isFinite(height) ? height : 0),
    width: Number.isFinite(width) ? width : 0,
    height: Number.isFinite(height) ? height : 0,
  };
}

// --------------------------------------------------
// Draw editor-created elements
// --------------------------------------------------

function drawEditorElement(page, element, pdfFonts) {
  const type = element.type;
  const style = element.style || {};
  const box = getPdfPosition(page, element);
  if (element.type === "text") {
  console.log("TEXT EXPORT POSITION:", {
    original: {
      x: element.x,
      y: element.y,
      width: element.width,
      height: element.height,
      fontSize: element.style?.fontSize,
      text: element.text,
    },
    converted: box,
    pdfPage: {
      width: page.getWidth(),
      height: page.getHeight(),
    },
  });
}
  const opacity = getOpacity(style, element);

  if (box.width <= 0 || box.height <= 0) return;
  // Tick mark
  if (type === "tick") {
    const strokeWidth = Math.max(
      1,
      Math.min(12, Number(style.strokeWidth) || 3)
    );

    // Match the tick's proportions to the editor SVG.
    const start = {
      x: box.x + box.width * (5 / 40),
      y: box.y + box.height * (1 - 21 / 40),
    };

    const middle = {
      x: box.x + box.width * (15 / 40),
      y: box.y + box.height * (1 - 31 / 40),
    };

    const end = {
      x: box.x + box.width * (35 / 40),
      y: box.y + box.height * (1 - 8 / 40),
    };

    const color = getColor(style.color || "#000000");

    page.drawLine({
      start,
      end: middle,
      thickness: strokeWidth,
      color,
      opacity,
    });

    page.drawLine({
      start: middle,
      end,
      thickness: strokeWidth,
      color,
      opacity,
    });

    return;
  }
  // Highlight
  if (type === "highlight") {
    page.drawRectangle({
      x: box.x,
      y: box.y,
      width: box.width,
      height: box.height,
      color: getColor(
        style.backgroundColor || style.color || "#FFFF00"
      ),
      opacity,
      borderWidth: 0,
    });
    return;
  }

  // Underline
  if (type === "underline") {
    page.drawLine({
      start: { x: box.x, y: box.y },
      end: { x: box.x + box.width, y: box.y },
      thickness: Number(style.strokeWidth) || 2,
      color: getColor(style.color || "#111827"),
      opacity,
    });
    return;
  }

  // Strikethrough
  if (type === "strikethrough") {
    const middleY = box.y + box.height / 2;

    page.drawLine({
      start: { x: box.x, y: middleY },
      end: { x: box.x + box.width, y: middleY },
      thickness: Number(style.strokeWidth) || 2,
      color: getColor(style.color || "#111827"),
      opacity,
    });
    return;
  }


  // Shapes
  if (type === "shape") {
    const shape = element.shape || "rectangle";
    const stroke = getColor(style.stroke || "#111827");
    const strokeWidth = Math.max(
      0.5,
      Number(style.strokeWidth) || 2
    );

    const fillValue = style.fill;
    const hasFill =
      typeof fillValue === "string" &&
      fillValue !== "transparent" &&
      fillValue !== "none";

    const common = {
      borderColor: stroke,
      borderWidth: strokeWidth,
      opacity,
    };

    const fillOptions = hasFill
      ? { color: getColor(fillValue) }
      : {};
    // while PDF coordinates start at the bottom-left.
    const start = {
      x: element.flipX
        ? box.x + box.width
        : box.x,
      y: element.flipY
        ? box.y
        : box.y + box.height,
    };

    const end = {
      x: element.flipX
        ? box.x
        : box.x + box.width,
      y: element.flipY
        ? box.y + box.height
        : box.y,
    };

    const lineShapes = [
      "line",
      "arrow",
      "double-arrow",
      "dashed-line",
      "dotted-line",
    ];

    if (lineShapes.includes(shape)) {
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const length = Math.hypot(dx, dy);

      if (length < 0.01) return;

      const ux = dx / length;
      const uy = dy / length;

      const drawSegment = (from, to) => {
        page.drawLine({
          start: from,
          end: to,
          thickness: strokeWidth,
          color: stroke,
          opacity,
        });
      };

      // Solid, dashed, and dotted line bodies.
      if (
        shape === "line" ||
        shape === "arrow" ||
        shape === "double-arrow"
      ) {
        drawSegment(start, end);
      } else {
        const dashLength =
          shape === "dotted-line" ? 1 : 8;

        const gapLength =
          shape === "dotted-line" ? 4 : 5;

        for (
          let distance = 0;
          distance < length;
          distance += dashLength + gapLength
        ) {
          const nextDistance = Math.min(
            distance + dashLength,
            length
          );

          drawSegment(
            {
              x: start.x + ux * distance,
              y: start.y + uy * distance,
            },
            {
              x: start.x + ux * nextDistance,
              y: start.y + uy * nextDistance,
            }
          );
        }
      }

      // Draw arrowheads using two line segments.
      const drawArrowHead = (tip, directionX, directionY) => {
        const headLength = Math.min(
          12,
          Math.max(6, length * 0.2)
        );

        const headAngle = Math.PI / 6;

        for (const sign of [-1, 1]) {
          const angle =
            Math.atan2(directionY, directionX) +
            Math.PI +
            sign * headAngle;

          page.drawLine({
            start: tip,
            end: {
              x: tip.x + Math.cos(angle) * headLength,
              y: tip.y + Math.sin(angle) * headLength,
            },
            thickness: strokeWidth,
            color: stroke,
            opacity,
          });
        }
      };

      if (shape === "arrow") {
        drawArrowHead(end, ux, uy);
      }

      if (shape === "double-arrow") {
        drawArrowHead(end, ux, uy);
        drawArrowHead(start, -ux, -uy);
      }

      return;
    }

    // Ellipse and circle.
    if (shape === "circle" || shape === "ellipse") {
      page.drawEllipse({
        x: box.x + box.width / 2,
        y: box.y + box.height / 2,
        xScale: box.width / 2,
        yScale: box.height / 2,
        ...fillOptions,
        ...common,
      });

      return;
    }

    const w = box.width;
const h = box.height;
let path;

switch (shape) {
 case "triangle":
  path = `M ${w / 2} 0 L ${w} ${h} L 0 ${h} Z`;
  break;

  case "diamond":
    path = `M ${w / 2} 0 L ${w} ${h / 2} L ${w / 2} ${h} L 0 ${h / 2} Z`;
    break;

  case "star": {
    const points = [];

    for (let i = 0; i < 10; i += 1) {
      const angle = (Math.PI * i) / 5 - Math.PI / 2;
      const radius = i % 2 === 0 ? 0.48 : 0.21;

      points.push({
        x: w / 2 + Math.cos(angle) * w * radius,
        y: h / 2 - Math.sin(angle) * h * radius,
      });
    }

    path =
      points
        .map(
          (point, index) =>
            `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`
        )
        .join(" ") + " Z";
    break;
  }

  case "polygon":
    path =
      `M ${w * 0.25} ${h} ` +
      `L ${w * 0.75} ${h} ` +
      `L ${w} ${h / 2} ` +
      `L ${w * 0.75} 0 ` +
      `L ${w * 0.25} 0 ` +
      `L 0 ${h / 2} Z`;
    break;

  case "rounded-rectangle": {
    const radius = Math.min(12, w / 4, h / 4);

    path =
      `M ${radius} ${h} ` +
      `L ${w - radius} ${h} ` +
      `Q ${w} ${h} ${w} ${h - radius} ` +
      `L ${w} ${radius} ` +
      `Q ${w} 0 ${w - radius} 0 ` +
      `L ${radius} 0 ` +
      `Q 0 0 0 ${radius} ` +
      `L 0 ${h - radius} ` +
      `Q 0 ${h} ${radius} ${h} Z`;
    break;
  }

  case "rectangle":
  default:
    page.drawRectangle({
      x: box.x,
      y: box.y,
      width: w,
      height: h,
      ...fillOptions,
      ...common,
    });
    return;
}

page.drawSvgPath(path, {
  x: box.x,
  y: box.y + box.height,
  ...fillOptions,
  ...common,
});

return;
  }


  // Redaction overlay
  if (type === "redact") {
    page.drawRectangle({
      x: box.x,
      y: box.y,
      width: box.width,
      height: box.height,
      color: getColor(style.backgroundColor || "#000000"),
      opacity,
      borderWidth: 0,
    });
    return;
  }
  
  // Manual eraser
  if (type === "erase") {
    page.drawRectangle({
      x: box.x,
      y: box.y,
      width: box.width,
      height: box.height,
      color: getColor(
        style.backgroundColor || "#FFFFFF"
      ),
      opacity: 1,
      borderWidth: 0,
    });
    return;
  }

  // Freehand drawing
  if (type === "drawing") {
    const points = element.points || [];
    const pageHeight = page.getHeight();

    for (let i = 1; i < points.length; i += 1) {
      const previous = points[i - 1];
      const current = points[i];

      page.drawLine({
        start: {
          x: Number(previous.x) || 0,
          y: pageHeight - (Number(previous.y) || 0),
        },
        end: {
          x: Number(current.x) || 0,
          y: pageHeight - (Number(current.y) || 0),
        },
        thickness: Number(style.strokeWidth) || 2,
        color: getColor(style.color || "#111827"),
        opacity,
      });
    }

    return;
  }

  
if (type === "text") {
  const fontSize = Math.max(1, Number(style.fontSize) || 18);

  // Preserve explicit newlines and regular spaces.
  const content = String(element.text ?? "")
    .replace(/\r\n?/g, "\n")
    .replace(/\t/g, "    ");

  const font = getEditorFont(pdfFonts, style);
  const padding = Math.max(0, Number(style.padding) || 0);
  const availableWidth = Math.max(1, box.width - padding * 2);

  const lineHeight = Math.max(
    fontSize,
    Number(style.lineHeight) || fontSize * 1.2
  );

  const textColor = getColor(style.color || "#111827");
  const backgroundColor = style.backgroundColor;

  if (
    backgroundColor &&
    backgroundColor !== "transparent" &&
    backgroundColor !== "none"
  ) {
    page.drawRectangle({
      x: box.x,
      y: box.y,
      width: box.width,
      height: box.height,
      color: getColor(backgroundColor),
      opacity,
      borderWidth: 0,
    });
  }

  // Match the editor's textAlign property.
  const alignment =
    style.textAlign || style.align || "left";

  const spaceWidth = font.widthOfTextAtSize(" ", fontSize);
  const outputLines = [];

  // Wrap text ourselves instead of letting pdf-lib wrap it.
  for (const paragraph of content.split("\n")) {
    const tokens = paragraph.match(/ +|[^ ]+/g) || [];
    let lineTokens = [];
    let lineWidth = 0;
    let hasWord = false;

    const finishLine = () => {
      while (
        lineTokens.length > 0 &&
        /^ +$/.test(lineTokens[lineTokens.length - 1].text)
      ) {
        lineWidth -= lineTokens.pop().width;
      }

      outputLines.push({
        tokens: lineTokens,
        width: Math.max(0, lineWidth),
      });

      lineTokens = [];
      lineWidth = 0;
      hasWord = false;
    };

    for (const token of tokens) {
      const isSpaces = /^ +$/.test(token);
      const tokenWidth = isSpaces
        ? spaceWidth * token.length
        : font.widthOfTextAtSize(token, fontSize);

      if (isSpaces) {
        lineTokens.push({
          text: token,
          width: tokenWidth,
          isSpaces: true,
        });
        lineWidth += tokenWidth;
        continue;
      }

      if (
        hasWord &&
        lineWidth + tokenWidth > availableWidth
      ) {
        finishLine();
      }

      // Keep a long word intact, as far as possible.
      lineTokens.push({
        text: token,
        width: tokenWidth,
        isSpaces: false,
      });

      lineWidth += tokenWidth;
      hasWord = true;
    }

    finishLine();
  }

  // Keep the vertical position that already worked for you.
  const textY = box.y + box.height - fontSize - 8;

  outputLines.forEach((line, index) => {
    let textX = box.x + padding;

    if (alignment === "center") {
      textX += Math.max(
        0,
        (availableWidth - line.width) / 2
      );
    } else if (alignment === "right") {
      textX += Math.max(
        0,
        availableWidth - line.width
      );
    }

    const lineY = textY - index * lineHeight;
    let cursorX = textX;

    for (const token of line.tokens) {
      if (token.isSpaces) {
        // Advance the cursor without asking pdf-lib to draw
        // or normalize the spaces.
        cursorX += token.width;
        continue;
      }

      page.drawText(token.text, {
        x: cursorX,
        y: lineY,
        size: fontSize,
        font,
        color: textColor,
        opacity,
      });

      cursorX += token.width;
    }

    if (
      style.textDecoration === "underline" &&
      line.width > 0
    ) {
      page.drawLine({
        start: { x: textX, y: lineY - 2 },
        end: { x: textX + line.width, y: lineY - 2 },
        thickness: Math.max(0.75, fontSize / 18),
        color: textColor,
        opacity,
      });
    }
  });

  return;
}

}

// --------------------------------------------------
// Draw images
// --------------------------------------------------

async function drawEditorImage(pdfDoc, page, element) {
  const src = element.src;

  if (
    typeof src !== "string" ||
    !src.startsWith("data:image/")
  ) {
    throw new Error("The image source is missing or invalid.");
  }

  const commaIndex = src.indexOf(",");

  if (commaIndex === -1) {
    throw new Error("The image data URL is invalid.");
  }

  const header = src.slice(0, commaIndex).toLowerCase();
  const base64Data = src.slice(commaIndex + 1);

  let binaryString;

  try {
    binaryString = atob(base64Data);
  } catch {
    throw new Error("Could not decode the image data.");
  }

  const imageBytes = new Uint8Array(binaryString.length);

  for (let i = 0; i < binaryString.length; i += 1) {
    imageBytes[i] = binaryString.charCodeAt(i);
  }

  let embeddedImage;

  if (header.includes("image/png")) {
    embeddedImage = await pdfDoc.embedPng(imageBytes);
  } else if (
    header.includes("image/jpeg") ||
    header.includes("image/jpg")
  ) {
    embeddedImage = await pdfDoc.embedJpg(imageBytes);
  } else {
    throw new Error("Unsupported image format. Please use PNG or JPG.");
  }

  const box = getPdfPosition(page, element);

  if (box.width <= 0 || box.height <= 0) {
    throw new Error("The image width or height is invalid.");
  }

  const crop = {
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    ...(element.crop ?? {}),
  };

  const top = Math.max(0, Math.min(95, Number(crop.top) || 0));
  const right = Math.max(0, Math.min(95, Number(crop.right) || 0));
  const bottom = Math.max(0, Math.min(95, Number(crop.bottom) || 0));
  const left = Math.max(0, Math.min(95, Number(crop.left) || 0));

  if (left + right >= 100 || top + bottom >= 100) {
    throw new Error("Invalid image crop values.");
  }

  const cropX = box.x + (box.width * left) / 100;
  const cropY = box.y + (box.height * bottom) / 100;
  const cropWidth = box.width * (1 - (left + right) / 100);
  const cropHeight = box.height * (1 - (top + bottom) / 100);

  page.pushOperators(
    pushGraphicsState(),
    rectangle(cropX, cropY, cropWidth, cropHeight),
    clip(),
    endPath()
  );

  try {
    page.drawImage(embeddedImage, {
      x: box.x,
      y: box.y,
      width: box.width,
      height: box.height,
      rotate: degrees(Number(element.rotation) || 0),
      opacity: getOpacity(element.style || {}, element),
    });
  } finally {
    page.pushOperators(popGraphicsState());
  }
}

// --------------------------------------------------
// Create edited PDF
// --------------------------------------------------
export async function createEditedPdf({
  file,
  removedPdfTexts = [],
  editedTexts = [],
  elements = [],
  editedOcrWords = [],
  removedOcrWords = [],
  pageOrder = null,
}) {
  if (!file) {
    throw new Error("Please open a PDF first.");
  }

  const buffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(buffer);
  const pages = pdfDoc.getPages();
  const pdfFonts = await embedEditorFonts(pdfDoc);

  // 1. Cover removed original PDF text
  for (const text of removedPdfTexts) {
    const page = pages[Number(text.pageNumber) - 1];
    if (!page) continue;

    const box = getTextBox(text);

    if (!box) {
      console.warn(
        "Skipped removed text with invalid coordinates:",
        text.id
      );
      continue;
    }

    coverText(page, box);
  }

  // 2. Cover and replace edited original PDF text
  for (const text of editedTexts) {
    const page = pages[Number(text.pageNumber) - 1];
    if (!page) continue;

    const box = getTextBox(text);

    if (!box) {
      console.warn(
        "Skipped edited text with invalid coordinates:",
        text.id
      );
      continue;
    }

    coverText(page, box);

    const style = {
      ...(text.style || {}),
      ...text,
    };

    const font = getEditorFont(pdfFonts, style);
    const replacement = String(text.text ?? "");

    page.drawText(replacement, {
      x: box.x,
      y: box.baselineY + box.fontSize * 0.2,
      size: box.fontSize,
      font,
      color: getColor(style.color || "#111827"),
      maxWidth: Math.max(1, box.width),
    });
  }

  // 3. Apply OCR changes to scanned PDF pages.
  const removedOcrIds = new Set(
    removedOcrWords.map((word) => word.id)
  );

  // Cover deleted OCR words.
  for (const word of removedOcrWords) {
    const page = pages[Number(word.pageNumber) - 1];
    if (!page) continue;

    const box = getOcrPdfBox(page, word);
    if (!box) {
      console.warn("Skipped OCR deletion: invalid bounds", word.id);
      continue;
    }

    page.drawRectangle({
      x: Math.max(0, box.x - 1),
      y: Math.max(0, box.y - 1),
      width: Math.min(
        box.width + 2,
        page.getWidth() - Math.max(0, box.x - 1)
      ),
      height: box.height + 2,
     color: getOcrBackgroundColor(word),
      borderWidth: 0,
    });
  }

  // Cover original words and draw replacements.
  for (const word of editedOcrWords) {
    if (removedOcrIds.has(word.id)) continue;

    const page = pages[Number(word.pageNumber) - 1];
    if (!page) continue;

    const box = getOcrPdfBox(page, word);

    if (!box) {
      console.warn("Skipped OCR edit: invalid bounds", word.id);
      continue;
    }

    page.drawRectangle({
      x: Math.max(0, box.x - 1),
      y: Math.max(0, box.y - 1),
      width: Math.min(
        box.width + 2,
        page.getWidth() - Math.max(0, box.x - 1)
      ),
      height: box.height + 2,
      color: getOcrBackgroundColor(word),
      borderWidth: 0,
    });


const replacement = String(word.text ?? "").trim();

if (!replacement) continue;

const font = pdfFonts.regularFont;
const baseFontSize = Math.max(5, box.height * 0.78);
const availableWidth = Math.max(1, box.width);

const measuredWidth = font.widthOfTextAtSize(
  replacement,
  baseFontSize
);

const fontSize =
  measuredWidth > availableWidth
    ? Math.max(
        4,
        baseFontSize * (availableWidth / measuredWidth)
      )
    : baseFontSize;

page.drawText(replacement, {
  x: box.x,
  y: box.y + Math.max(0, (box.height - fontSize) / 2),
  size: fontSize,
  font,
  color: rgb(0, 0, 0),
  maxWidth: availableWidth,
});
  }

  // 4. Draw newly created editor elements.
  const exportElements = [...elements].sort((a, b) => {
  const layerA = a.type === "image" ? 0 : 1;
  const layerB = b.type === "image" ? 0 : 1;

  return layerA - layerB;
});

for (const element of exportElements) {
    const pageIndex = Number(element.pageNumber) - 1;
    const page = pages[pageIndex];

    if (!page) {
      console.warn(
        "Skipped element with invalid page number:",
        element.id
      );
      continue;
    }

    try {
      if (
  element.type === "image" ||
  element.type === "signature"
) {
  await drawEditorImage(pdfDoc, page, element);
} else {
  drawEditorElement(page, element, pdfFonts);
}
    } catch (error) {
      console.error(
        `Could not export element ${element.id}:`,
        error
      );

      if (
  element.type === "image" ||
  element.type === "signature"
) {
  throw error;
}
    }
  }

   // 5. Apply page management operations after all existing
  // edits have been applied to their original pages.
  //
  // Each entry uses a zero-based sourcePageIndex:
  // { sourcePageIndex: 2, rotation: 90 }
  //
  // Repeated sourcePageIndex values duplicate a page.
  // The order of entries determines the exported page order.

  if (pageOrder !== null) {
    if (!Array.isArray(pageOrder) || pageOrder.length === 0) {
      throw new Error(
        "The PDF must contain at least one page."
      );
    }

    const sourcePages = pdfDoc.getPages();

    for (const item of pageOrder) {
      const sourcePageIndex = Number(item.sourcePageIndex);

      if (
        !Number.isInteger(sourcePageIndex) ||
        sourcePageIndex < 0 ||
        sourcePageIndex >= sourcePages.length
      ) {
        throw new Error(
          "A page operation refers to an invalid source page."
        );
      }

      const rotation = Number(item.rotation ?? 0);

      if (
        !Number.isFinite(rotation) ||
        rotation % 90 !== 0
      ) {
        throw new Error(
          "Page rotation must be a multiple of 90 degrees."
        );
      }
    }

    const managedPdf = await PDFDocument.create();

    const copiedPages = await managedPdf.copyPages(
      pdfDoc,
      pageOrder.map((item) => Number(item.sourcePageIndex))
    );

    copiedPages.forEach((page, index) => {
      const requestedRotation = Number(
        pageOrder[index].rotation ?? 0
      );

      const existingRotation = page.getRotation().angle;

      const finalRotation =
        ((existingRotation + requestedRotation) % 360 + 360) %
        360;

      page.setRotation(degrees(finalRotation));

      managedPdf.addPage(page);
    });

    return await managedPdf.save();
  }

  // Preserve the existing export behavior when page
  // management has not been used.
  return await pdfDoc.save();
}

// --------------------------------------------------
// Download PDF
// --------------------------------------------------

export async function downloadPdf(
  pdfBytes,
  fileName = "edited-document.pdf"
) {
  const blob = new Blob([pdfBytes], {
    type: "application/pdf",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = fileName;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}
export async function savePdfAs(
  pdfBytes,
  suggestedName = "edited-document.pdf"
) {
  // Modern way – real “Save As” dialog (Chrome, Edge, Opera)
  if ("showSaveFilePicker" in window) {
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName,
        types: [
          {
            description: "PDF Document",
            accept: {
              "application/pdf": [".pdf"],
            },
          },
        ],
      });

      const writable = await handle.createWritable();
      await writable.write(pdfBytes);
      await writable.close();
      return;
    } catch (err) {
      // User cancelled the dialog
      if (err.name === "AbortError") return;

      console.warn(
        "showSaveFilePicker failed, falling back to download",
        err
      );
    }
  }

  // Fallback for Firefox, Safari and older browsers
  const blob = new Blob([pdfBytes], {
    type: "application/pdf",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = suggestedName;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}