export const DEFAULT_COLORS = {
  BLACK: "#000000",
  WHITE: "#FFFFFF",
  RED: "#EF4444",
  BLUE: "#2563EB",
  GREEN: "#16A34A",
  YELLOW: "#FACC15",
  ORANGE: "#F97316",
  PURPLE: "#9333EA",
  GRAY: "#6B7280",
};


export const HIGHLIGHT_COLORS = [
  "#FFFF00",
  "#00FF00",
  "#00FFFF",
  "#FF69B4",
  "#FFA500",
  "#FFD700",
];


export const isValidHexColor = (
  color,
) => {
  if (
    typeof color !== "string"
  ) {
    return false;
  }

  return /^#([0-9A-F]{3}|[0-9A-F]{6}|[0-9A-F]{8})$/i.test(
    color.trim(),
  );
};


export const normalizeHexColor = (
  color,
  fallback = DEFAULT_COLORS.BLACK,
) => {
  if (
    typeof color !== "string"
  ) {
    return fallback;
  }

  let value =
    color.trim();

  if (!value) {
    return fallback;
  }

  if (!value.startsWith("#")) {
    value = `#${value}`;
  }

  if (
    !isValidHexColor(value)
  ) {
    return fallback;
  }

  if (
    value.length === 4
  ) {
    const r = value[1];
    const g = value[2];
    const b = value[3];

    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }

  return value.toUpperCase();
};


export const hexToRgb = (
  color,
) => {
  const hex =
    normalizeHexColor(
      color,
    ).replace("#", "");

  const value =
    hex.length === 8
      ? hex.slice(0, 6)
      : hex;

  return {
    r: parseInt(
      value.slice(0, 2),
      16,
    ),

    g: parseInt(
      value.slice(2, 4),
      16,
    ),

    b: parseInt(
      value.slice(4, 6),
      16,
    ),
  };
};


export const rgbToHex = (
  r,
  g,
  b,
) => {
  const toHex = (
    value,
  ) => {
    const number =
      Math.max(
        0,
        Math.min(
          255,
          Number(value) || 0,
        ),
      );

    return Math.round(
      number,
    )
      .toString(16)
      .padStart(2, "0");
  };

  return `#${toHex(r)}${toHex(
    g,
  )}${toHex(b)}`.toUpperCase();
};


export const hexToRgba = (
  color,
  alpha = 1,
) => {
  const {
    r,
    g,
    b,
  } = hexToRgb(color);

  const safeAlpha =
    Math.max(
      0,
      Math.min(
        1,
        Number(alpha),
      ),
    );

  return `rgba(${r}, ${g}, ${b}, ${safeAlpha})`;
};


export const rgbaToString = ({
  r,
  g,
  b,
  a = 1,
}) => {
  return `rgba(${r}, ${g}, ${b}, ${a})`;
};


export const hexToRgbString = (
  color,
) => {
  const {
    r,
    g,
    b,
  } = hexToRgb(color);

  return `rgb(${r}, ${g}, ${b})`;
};


export const getContrastColor = (
  color,
) => {
  const {
    r,
    g,
    b,
  } = hexToRgb(color);

  const brightness =
    (r * 299 +
      g * 587 +
      b * 114) /
    1000;

  return brightness >= 128
    ? DEFAULT_COLORS.BLACK
    : DEFAULT_COLORS.WHITE;
};


export const lightenColor = (
  color,
  amount = 0.2,
) => {
  const {
    r,
    g,
    b,
  } = hexToRgb(color);

  const factor =
    Math.max(
      0,
      Math.min(1, amount),
    );

  return rgbToHex(
    r +
      (255 - r) *
        factor,
    g +
      (255 - g) *
        factor,
    b +
      (255 - b) *
        factor,
  );
};


export const darkenColor = (
  color,
  amount = 0.2,
) => {
  const {
    r,
    g,
    b,
  } = hexToRgb(color);

  const factor =
    Math.max(
      0,
      Math.min(1, amount),
    );

  return rgbToHex(
    r * (1 - factor),
    g * (1 - factor),
    b * (1 - factor),
  );
};


export const isLightColor = (
  color,
) => {
  return (
    getContrastColor(color) ===
    DEFAULT_COLORS.BLACK
  );
};


export const isDarkColor = (
  color,
) => {
  return (
    getContrastColor(color) ===
    DEFAULT_COLORS.WHITE
  );
};