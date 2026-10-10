import {
  PAGE_SIZES,
  getPageOrientation,
  getRotatedPageSize,
} from "../constants/pageSizes";


export const normalizeRotation = (
  rotation = 0,
) => {
  const normalized =
    rotation % 360;

  return (
    normalized < 0
      ? normalized + 360
      : normalized
  );
};


export const rotatePage = (
  rotation = 0,
  degrees = 90,
) => {
  return normalizeRotation(
    rotation + degrees,
  );
};


export const getPageDimensions = (
  page,
) => {
  if (!page) {
    return {
      width: 0,
      height: 0,
    };
  }

  /*
   * PDF.js page objects expose the
   * unscaled viewport dimensions.
   */
  const viewport =
    page.getViewport({
      scale: 1,
    });

  return {
    width: viewport.width,
    height: viewport.height,
  };
};


export const getScaledPageDimensions = (
  page,
  scale = 1,
) => {
  const dimensions =
    getPageDimensions(page);

  return {
    width:
      dimensions.width *
      scale,

    height:
      dimensions.height *
      scale,
  };
};


export const getPageSizeName = ({
  width,
  height,
  tolerance = 5,
}) => {
  const sizes =
    Object.values(
      PAGE_SIZES,
    );

  for (const size of sizes) {
    const portraitMatch =
      Math.abs(
        width - size.width,
      ) <= tolerance &&
      Math.abs(
        height - size.height,
      ) <= tolerance;

    const landscapeMatch =
      Math.abs(
        width - size.height,
      ) <= tolerance &&
      Math.abs(
        height - size.width,
      ) <= tolerance;

    if (
      portraitMatch ||
      landscapeMatch
    ) {
      return size.name;
    }
  }

  return "Custom";
};


export const getPageInfo = (
  page,
) => {
  const dimensions =
    getPageDimensions(page);

  return {
    ...dimensions,

    orientation:
      getPageOrientation(
        dimensions.width,
        dimensions.height,
      ),

    size:
      getPageSizeName(
        dimensions,
      ),
  };
};


export const getRotatedDimensions = ({
  width,
  height,
  rotation = 0,
}) => {
  return getRotatedPageSize(
    width,
    height,
    rotation,
  );
};


export const isPortraitPage = ({
  width,
  height,
}) => {
  return height >= width;
};


export const isLandscapePage = ({
  width,
  height,
}) => {
  return width > height;
};


export const getPageAspectRatio = ({
  width,
  height,
}) => {
  if (!height) {
    return 1;
  }

  return width / height;
};


export const getCenterPosition = ({
  pageWidth,
  pageHeight,
  elementWidth,
  elementHeight,
}) => {
  return {
    x:
      (pageWidth -
        elementWidth) /
      2,

    y:
      (pageHeight -
        elementHeight) /
      2,
  };
};


export const isValidPageNumber = ({
  pageNumber,
  totalPages,
}) => {
  return (
    Number.isInteger(
      pageNumber,
    ) &&
    pageNumber >= 1 &&
    pageNumber <= totalPages
  );
};


export const clampPageNumber = ({
  pageNumber,
  totalPages,
}) => {
  if (!totalPages) {
    return 1;
  }

  return Math.min(
    Math.max(
      Number(pageNumber) || 1,
      1,
    ),
    totalPages,
  );
};


export const getNextPageNumber = ({
  currentPage,
  totalPages,
}) => {
  return Math.min(
    currentPage + 1,
    totalPages,
  );
};


export const getPreviousPageNumber = ({
  currentPage,
}) => {
  return Math.max(
    currentPage - 1,
    1,
  );
};


export const getPageRange = ({
  start = 1,
  end,
}) => {
  if (!end || end < start) {
    return [];
  }

  return Array.from(
    {
      length:
        end - start + 1,
    },
    (_, index) =>
      start + index,
  );
};


export const reorderPages = (
  pages,
  fromIndex,
  toIndex,
) => {
  if (!Array.isArray(pages)) {
    return [];
  }

  if (
    fromIndex < 0 ||
    fromIndex >= pages.length ||
    toIndex < 0 ||
    toIndex >= pages.length
  ) {
    return pages;
  }

  const result = [
    ...pages,
  ];

  const [
    movedPage,
  ] = result.splice(
    fromIndex,
    1,
  );

  result.splice(
    toIndex,
    0,
    movedPage,
  );

  return result;
};


export const duplicatePageData = (
  page,
) => {
  if (!page) {
    return null;
  }

  return {
    ...page,
    id: crypto.randomUUID(),
  };
};


export const getPageRotationTransform = (
  rotation = 0,
) => {
  const normalizedRotation =
    normalizeRotation(
      rotation,
    );

  switch (
    normalizedRotation
  ) {
    case 90:
      return "rotate(90deg)";

    case 180:
      return "rotate(180deg)";

    case 270:
      return "rotate(270deg)";

    default:
      return "rotate(0deg)";
  }
};