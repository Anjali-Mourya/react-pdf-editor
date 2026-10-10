export const PAGE_SIZES = {
  A4: {
    name: "A4",
    width: 595.28,
    height: 841.89,
  },

  A3: {
    name: "A3",
    width: 841.89,
    height: 1190.55,
  },

  A5: {
    name: "A5",
    width: 419.53,
    height: 595.28,
  },

  LETTER: {
    name: "Letter",
    width: 612,
    height: 792,
  },

  LEGAL: {
    name: "Legal",
    width: 612,
    height: 1008,
  },

  TABLOID: {
    name: "Tabloid",
    width: 792,
    height: 1224,
  },

  B4: {
    name: "B4",
    width: 708.66,
    height: 1000.63,
  },

  B5: {
    name: "B5",
    width: 498.9,
    height: 708.66,
  },
};

export const getPageSize = (size) => {
  if (!size) {
    return PAGE_SIZES.A4;
  }

  if (typeof size === "string") {
    return (
      PAGE_SIZES[size.toUpperCase()] ||
      PAGE_SIZES.A4
    );
  }

  return size;
};

export const getPageOrientation = (
  width,
  height,
) => {
  if (width > height) {
    return "landscape";
  }

  if (height > width) {
    return "portrait";
  }

  return "square";
};

export const getRotatedPageSize = (
  width,
  height,
  rotation = 0,
) => {
  const normalizedRotation =
    ((rotation % 360) + 360) % 360;

  if (
    normalizedRotation === 90 ||
    normalizedRotation === 270
  ) {
    return {
      width: height,
      height: width,
    };
  }

  return {
    width,
    height,
  };
};