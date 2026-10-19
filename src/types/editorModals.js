export const createTextElement = ({
  id,
  pageNumber,
  text = "New text",
  x = 100,
  y = 100,
  width = 200,
  height = 50,
}) => ({
  id,
  type: "text",
  pageNumber,
  text,
  x,
  y,
  width,
  height,
  rotation: 0,

  style: {
    fontSize: 18,
    fontFamily: "Arial",
    fontWeight: "400",
    fontStyle: "normal",
    textDecoration: "none",
    color: "#111827",
    backgroundColor: "transparent",
    textAlign: "left",
  },
});



export const createImageElement = ({
  id,
  pageNumber,
  src,
  x = 100,
  y = 100,
  width = 200,
  height = 150,
}) => ({
  id,
  type: "image",
  pageNumber,
  src,
  x,
  y,
  width,
  height,
  rotation: 0,
  opacity: 1,

  // Crop amounts as percentages (0–100)
  crop: {
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
});


export const createShapeElement = ({
  id,
  pageNumber,
  shape = "rectangle",
  x = 100,
  y = 100,
  width = 150,
  height = 100,
}) => ({
  id,
  type: "shape",
  pageNumber,
  shape,
  x,
  y,
  width,
  height,
  rotation: 0,

  style: {
    fill: "transparent",
    stroke: "#111827",
    strokeWidth: 2,
    opacity: 1,
  },
});


export const createHighlightElement = ({
  id,
  pageNumber,
  x = 100,
  y = 100,
  width = 150,
  height = 20,
  color = "#FFFF00",
  opacity = 0.4,
}) => ({
  id,
  type: "highlight",
  pageNumber,
  x,
  y,
  width,
  height,
  rotation: 0,

  style: {
    color,
    backgroundColor: color,
    opacity,
  },
});


export const createUnderlineElement = ({
  id,
  pageNumber,
  x = 100,
  y = 100,
  width = 150,
  height = 20,
  color = "#111827",
  strokeWidth = 2,
}) => ({
  id,
  type: "underline",
  pageNumber,
  x,
  y,
  width,
  height,
  rotation: 0,

  style: {
    color,
    strokeWidth,
  },
});


export const createStrikethroughElement = ({
  id,
  pageNumber,
  x = 100,
  y = 100,
  width = 150,
  height = 20,
  color = "#111827",
  strokeWidth = 2,
}) => ({
  id,
  type: "strikethrough",
  pageNumber,
  x,
  y,
  width,
  height,
  rotation: 0,

  style: {
    color,
    strokeWidth,
  },
});


export const createDrawingElement = ({
  id,
  pageNumber,
  points = [],
  color = "#111827",
  strokeWidth = 2,
  opacity = 1,
}) => ({
  id,
  type: "drawing",
  pageNumber,

  points,

  rotation: 0,

  style: {
    color,
    strokeWidth,
    opacity,
    fill: "none",
  },
});


export const createStampElement = ({
  id,
  pageNumber,
  text = "APPROVED",
  x = 100,
  y = 100,
  width = 150,
  height = 60,
  color = "#16A34A",
}) => ({
  id,
  type: "stamp",
  pageNumber,
  text,
  x,
  y,
  width,
  height,
  rotation: 0,

  style: {
    color,
    borderColor: color,
    backgroundColor: "transparent",
    opacity: 1,
  },
});


export const createSignatureElement = ({
  id,
  pageNumber,
  src,
  x = 100,
  y = 100,
  width = 200,
  height = 80,
}) => ({
  id,
  type: "signature",
  pageNumber,
  src,
  x,
  y,
  width,
  height,
  rotation: 0,
  opacity: 1,
});


export const createLinkElement = ({
  id,
  pageNumber,
  url = "",
  x = 100,
  y = 100,
  width = 150,
  height = 30,
}) => ({
  id,
  type: "link",
  pageNumber,
  url,
  x,
  y,
  width,
  height,
  rotation: 0,

  style: {
    color: "#2563EB",
    backgroundColor: "transparent",
    textDecoration: "underline",
  },
});


export const createRedactElement = ({
  id,
  pageNumber,
  x = 100,
  y = 100,
  width = 150,
  height = 30,
  color = "#000000",
}) => ({
  id,
  type: "redact",
  pageNumber,
  x,
  y,
  width,
  height,
  rotation: 0,

  style: {
    backgroundColor: color,
    color,
  },
});


export const createTableElement = ({
  id,
  pageNumber,
  x = 100,
  y = 100,
  rows = 3,
  columns = 3,
  width = 360,
  height = 150,
}) => {
  const rowCount = Math.max(1, Math.min(50, rows));
  const columnCount = Math.max(1, Math.min(20, columns));

  return {
    id,
    type: "table",
    pageNumber,
    x,
    y,
    width,
    height,
    rotation: 0,

    rows: Array.from({ length: rowCount }, (_, rowIndex) =>
      Array.from({ length: columnCount }, (_, columnIndex) => ({
        text: `Row ${rowIndex + 1}, Col ${columnIndex + 1}`,
      }))
    ),

    columnWidths: Array(columnCount).fill(width / columnCount),
    rowHeights: Array(rowCount).fill(height / rowCount),

    style: {
      borderColor: "#374151",
      borderWidth: 1,
      color: "#111827",
      backgroundColor: "#FFFFFF",
      fontSize: 14,
      fontFamily: "Arial",
      textAlign: "left",
      cellPadding: 6,
    },
  };
};
