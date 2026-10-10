export const clamp = (
  value,
  min,
  max,
) => {
  return Math.min(
    Math.max(value, min),
    max,
  );
};


/**
 * Convert a mouse/pointer position into
 * coordinates relative to the editor page.
 */
export const screenToEditor = ({
  clientX,
  clientY,
  rect,
  scale = 1,
}) => {
  if (!rect) {
    return {
      x: 0,
      y: 0,
    };
  }

  return {
    x:
      (clientX - rect.left) /
      scale,

    y:
      (clientY - rect.top) /
      scale,
  };
};


/**
 * Convert editor coordinates into
 * screen coordinates.
 */
export const editorToScreen = ({
  x,
  y,
  rect,
  scale = 1,
}) => {
  if (!rect) {
    return {
      x: 0,
      y: 0,
    };
  }

  return {
    x:
      rect.left +
      x * scale,

    y:
      rect.top +
      y * scale,
  };
};


/**
 * Convert PDF coordinates to editor
 * coordinates.
 *
 * PDF.js normally uses a bottom-left
 * coordinate system while the editor
 * uses a top-left coordinate system.
 */
export const pdfToEditor = ({
  x,
  y,
  pageHeight,
  scale = 1,
}) => {
  return {
    x: x * scale,

    y:
      (pageHeight - y) *
      scale,
  };
};


/**
 * Convert editor coordinates to PDF
 * coordinates.
 */
export const editorToPdf = ({
  x,
  y,
  pageHeight,
  scale = 1,
}) => {
  return {
    x: x / scale,

    y:
      pageHeight -
      y / scale,
  };
};


/**
 * Convert a PDF rectangle to editor
 * coordinates.
 */
export const pdfRectToEditor = ({
  x,
  y,
  width,
  height,
  pageHeight,
  scale = 1,
}) => {
  return {
    x: x * scale,

    y:
      (pageHeight -
        y -
        height) *
      scale,

    width:
      width * scale,

    height:
      height * scale,
  };
};


/**
 * Convert an editor rectangle to PDF
 * coordinates.
 */
export const editorRectToPdf = ({
  x,
  y,
  width,
  height,
  pageHeight,
  scale = 1,
}) => {
  return {
    x: x / scale,

    y:
      pageHeight -
      (y + height) /
        scale,

    width:
      width / scale,

    height:
      height / scale,
  };
};


/**
 * Convert a pointer movement into
 * a new element position.
 */
export const getDraggedPosition = ({
  startX,
  startY,
  currentX,
  currentY,
  elementX,
  elementY,
  scale = 1,
}) => {
  const deltaX =
    (currentX - startX) /
    scale;

  const deltaY =
    (currentY - startY) /
    scale;

  return {
    x: elementX + deltaX,
    y: elementY + deltaY,
  };
};


/**
 * Keep an element inside the PDF page.
 */
export const constrainElementToPage = ({
  x,
  y,
  width,
  height,
  pageWidth,
  pageHeight,
}) => {
  const safeWidth =
    Math.max(width || 0, 0);

  const safeHeight =
    Math.max(height || 0, 0);

  const maxX = Math.max(
    pageWidth -
      safeWidth,
    0,
  );

  const maxY = Math.max(
    pageHeight -
      safeHeight,
    0,
  );

  return {
    x: clamp(
      x,
      0,
      maxX,
    ),

    y: clamp(
      y,
      0,
      maxY,
    ),
  };
};


/**
 * Calculate the bounding box of
 * drawing points.
 */
export const getPointsBoundingBox = (
  points = [],
) => {
  if (!points.length) {
    return {
      x: 0,
      y: 0,
      width: 0,
      height: 0,
    };
  }

  const xs = points.map(
    (point) => point.x,
  );

  const ys = points.map(
    (point) => point.y,
  );

  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);

  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
  };
};


/**
 * Move drawing points when the
 * drawing element itself moves.
 */
export const translatePoints = (
  points = [],
  deltaX = 0,
  deltaY = 0,
) => {
  return points.map(
    (point) => ({
      ...point,
      x: point.x + deltaX,
      y: point.y + deltaY,
    }),
  );
};


/**
 * Scale drawing points around
 * their bounding box.
 */
export const scalePoints = (
  points = [],
  scaleX = 1,
  scaleY = 1,
) => {
  if (!points.length) {
    return [];
  }

  const bounds =
    getPointsBoundingBox(
      points,
    );

  return points.map(
    (point) => ({
      ...point,

      x:
        bounds.x +
        (point.x - bounds.x) *
          scaleX,

      y:
        bounds.y +
        (point.y - bounds.y) *
          scaleY,
    }),
  );
};


/**
 * Get the center point of an element.
 */
export const getElementCenter = ({
  x = 0,
  y = 0,
  width = 0,
  height = 0,
}) => {
  return {
    x: x + width / 2,
    y: y + height / 2,
  };
};


/**
 * Check whether a point is inside
 * an element.
 */
export const isPointInsideElement = ({
  pointX,
  pointY,
  x,
  y,
  width,
  height,
}) => {
  return (
    pointX >= x &&
    pointX <= x + width &&
    pointY >= y &&
    pointY <= y + height
  );
};