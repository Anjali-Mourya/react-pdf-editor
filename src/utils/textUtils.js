export const normalizeText = (
  text = "",
) => {
  return String(text)
    .replace(/\s+/g, " ")
    .trim();
};


export const isEmptyText = (
  text = "",
) => {
  return normalizeText(text).length === 0;
};


export const getTextLength = (
  text = "",
) => {
  return String(text).length;
};


export const getLineCount = (
  text = "",
) => {
  if (!text) {
    return 0;
  }

  return String(text).split(
    /\r?\n/,
  ).length;
};


export const splitTextIntoLines = (
  text = "",
) => {
  return String(text).split(
    /\r?\n/,
  );
};


export const getFontSizeFromTransform = (
  transform = [],
  scale = 1,
) => {
  if (!Array.isArray(transform)) {
    return 12 * scale;
  }

  const a =
    Number(transform[0]) || 0;

  const b =
    Number(transform[1]) || 0;

  const fontSize =
    Math.sqrt(
      a * a + b * b,
    );

  if (!fontSize) {
    return 12 * scale;
  }

  return fontSize * scale;
};


export const getPdfFontSizeFromTransform = (
  transform = [],
) => {
  if (!Array.isArray(transform)) {
    return 12;
  }

  const a =
    Number(transform[0]) || 0;

  const b =
    Number(transform[1]) || 0;

  const fontSize =
    Math.sqrt(
      a * a + b * b,
    );

  return fontSize || 12;
};


export const getTextWidth = ({
  text = "",
  fontSize = 12,
  fontFamily = "Arial",
  fontWeight = "400",
}) => {
  if (!text) {
    return 0;
  }

  /*
   * Use a temporary canvas when available
   * so browser text measurements are more
   * accurate than character-count estimates.
   */
  if (
    typeof document !==
    "undefined"
  ) {
    const canvas =
      document.createElement(
        "canvas",
      );

    const context =
      canvas.getContext("2d");

    if (context) {
      context.font = `${fontWeight} ${fontSize}px ${fontFamily}`;

      return context.measureText(
        String(text),
      ).width;
    }
  }

  /*
   * Fallback for environments where
   * canvas is unavailable.
   */
  return (
    String(text).length *
    fontSize *
    0.55
  );
};


export const getTextHeight = ({
  fontSize = 12,
  lineHeight = 1.2,
  lineCount = 1,
}) => {
  return (
    fontSize *
    lineHeight *
    Math.max(lineCount, 1)
  );
};


export const getTextBox = ({
  text = "",
  fontSize = 12,
  fontFamily = "Arial",
  fontWeight = "400",
  lineHeight = 1.2,
  padding = 0,
}) => {
  const lines =
    splitTextIntoLines(text);

  const longestLine =
    lines.reduce(
      (longest, line) =>
        line.length >
        longest.length
          ? line
          : longest,
      "",
    );

  const width =
    getTextWidth({
      text: longestLine,
      fontSize,
      fontFamily,
      fontWeight,
    }) +
    padding * 2;

  const height =
    getTextHeight({
      fontSize,
      lineHeight,
      lineCount:
        lines.length || 1,
    }) +
    padding * 2;

  return {
    width,
    height,
  };
};


export const getTextAlignmentOffset = ({
  containerWidth,
  textWidth,
  textAlign = "left",
}) => {
  const remainingSpace =
    Math.max(
      containerWidth -
        textWidth,
      0,
    );

  switch (textAlign) {
    case "center":
      return remainingSpace / 2;

    case "right":
      return remainingSpace;

    case "left":
    default:
      return 0;
  }
};


export const applyTextStyle = (
  element,
) => {
  if (!element) {
    return {};
  }

  const style =
    element.style || {};

  return {
    fontSize:
      style.fontSize ??
      18,

    fontFamily:
      style.fontFamily ??
      "Arial",

    fontWeight:
      style.fontWeight ??
      "400",

    fontStyle:
      style.fontStyle ??
      "normal",

    textDecoration:
      style.textDecoration ??
      "none",

    color:
      style.color ??
      "#111827",

    backgroundColor:
      style.backgroundColor ??
      "transparent",

    textAlign:
      style.textAlign ??
      "left",
  };
};


export const isTextElement = (
  element,
) => {
  return (
    element?.type === "text"
  );
};


export const getTextElementContent = (
  element,
) => {
  if (!element) {
    return "";
  }

  return String(
    element.text ?? "",
  );
};


export const replaceText = ({
  text = "",
  search = "",
  replacement = "",
  replaceAll = false,
}) => {
  if (!search) {
    return text;
  }

  if (replaceAll) {
    return String(text).split(
      search,
    ).join(replacement);
  }

  return String(text).replace(
    search,
    replacement,
  );
};


export const truncateText = (
  text = "",
  maxLength = 100,
) => {
  const value = String(text);

  if (
    value.length <=
    maxLength
  ) {
    return value;
  }

  if (maxLength <= 3) {
    return value.slice(
      0,
      maxLength,
    );
  }

  return `${value.slice(
    0,
    maxLength - 3,
  )}...`;
};


export const getTextColor = (
  element,
) => {
  return (
    element?.style?.color ||
    "#111827"
  );
};


export const getTextBackgroundColor = (
  element,
) => {
  return (
    element?.style
      ?.backgroundColor ||
    "transparent"
  );
};