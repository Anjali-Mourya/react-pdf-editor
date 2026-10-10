export const FILE_TYPES = {
  PDF: "application/pdf",

  IMAGE_PNG: "image/png",
  IMAGE_JPEG: "image/jpeg",
  IMAGE_WEBP: "image/webp",
  IMAGE_GIF: "image/gif",
  IMAGE_SVG: "image/svg+xml",
};

export const PDF_EXTENSIONS = [
  ".pdf",
];

export const IMAGE_EXTENSIONS = [
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".gif",
  ".svg",
];

export const ACCEPTED_PDF_TYPES = [
  FILE_TYPES.PDF,
];

export const ACCEPTED_IMAGE_TYPES = [
  FILE_TYPES.IMAGE_PNG,
  FILE_TYPES.IMAGE_JPEG,
  FILE_TYPES.IMAGE_WEBP,
  FILE_TYPES.IMAGE_GIF,
  FILE_TYPES.IMAGE_SVG,
];

export const ACCEPTED_FILE_TYPES = [
  ...ACCEPTED_PDF_TYPES,
  ...ACCEPTED_IMAGE_TYPES,
];

export const isPdfFile = (file) => {
  if (!file) {
    return false;
  }

  return (
    file.type === FILE_TYPES.PDF ||
    file.name
      ?.toLowerCase()
      .endsWith(".pdf")
  );
};

export const isImageFile = (file) => {
  if (!file) {
    return false;
  }

  return (
    ACCEPTED_IMAGE_TYPES.includes(
      file.type,
    ) ||
    IMAGE_EXTENSIONS.some((extension) =>
      file.name
        ?.toLowerCase()
        .endsWith(extension),
    )
  );
};

export const isSupportedFile = (
  file,
) => {
  return (
    isPdfFile(file) ||
    isImageFile(file)
  );
};