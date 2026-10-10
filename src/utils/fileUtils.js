import {
  ACCEPTED_FILE_TYPES,
  ACCEPTED_IMAGE_TYPES,
  FILE_TYPES,
  isImageFile,
  isPdfFile,
  isSupportedFile,
} from "../constants/fileTypes";


export const getFileExtension = (
  fileName = "",
) => {
  const lastDot =
    fileName.lastIndexOf(".");

  if (
    lastDot === -1 ||
    lastDot === fileName.length - 1
  ) {
    return "";
  }

  return fileName
    .slice(lastDot + 1)
    .toLowerCase();
};


export const getFileNameWithoutExtension = (
  fileName = "",
) => {
  const lastDot =
    fileName.lastIndexOf(".");

  if (lastDot <= 0) {
    return fileName;
  }

  return fileName.slice(0, lastDot);
};


export const isValidPdfFile = (
  file,
) => {
  return isPdfFile(file);
};


export const isValidImageFile = (
  file,
) => {
  return isImageFile(file);
};


export const isValidFile = (
  file,
) => {
  return isSupportedFile(file);
};


export const validatePdfFile = (
  file,
) => {
  if (!file) {
    return {
      valid: false,
      error: "No file selected.",
    };
  }

  if (!isPdfFile(file)) {
    return {
      valid: false,
      error: "Please select a valid PDF file.",
    };
  }

  return {
    valid: true,
    error: null,
  };
};


export const validateImageFile = (
  file,
) => {
  if (!file) {
    return {
      valid: false,
      error: "No image selected.",
    };
  }

  if (!isImageFile(file)) {
    return {
      valid: false,
      error: "Please select a valid image file.",
    };
  }

  return {
    valid: true,
    error: null,
  };
};


export const validateFile = (
  file,
) => {
  if (!file) {
    return {
      valid: false,
      error: "No file selected.",
    };
  }

  if (!isSupportedFile(file)) {
    return {
      valid: false,
      error: "This file type is not supported.",
    };
  }

  return {
    valid: true,
    error: null,
  };
};


export const readFileAsArrayBuffer = (
  file,
) => {
  return new Promise(
    (resolve, reject) => {
      if (!file) {
        reject(
          new Error(
            "No file provided.",
          ),
        );
        return;
      }

      const reader =
        new FileReader();

      reader.onload = () => {
        resolve(
          reader.result,
        );
      };

      reader.onerror = () => {
        reject(
          reader.error ||
            new Error(
              "Unable to read file.",
            ),
        );
      };

      reader.readAsArrayBuffer(file);
    },
  );
};


export const readFileAsDataUrl = (
  file,
) => {
  return new Promise(
    (resolve, reject) => {
      if (!file) {
        reject(
          new Error(
            "No file provided.",
          ),
        );
        return;
      }

      const reader =
        new FileReader();

      reader.onload = () => {
        resolve(
          reader.result,
        );
      };

      reader.onerror = () => {
        reject(
          reader.error ||
            new Error(
              "Unable to read file.",
            ),
        );
      };

      reader.readAsDataURL(file);
    },
  );
};


export const formatFileSize = (
  bytes = 0,
) => {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return "0 Bytes";
  }

  const units = [
    "Bytes",
    "KB",
    "MB",
    "GB",
  ];

  const index = Math.min(
    Math.floor(
      Math.log(bytes) /
        Math.log(1024),
    ),
    units.length - 1,
  );

  const value =
    bytes /
    Math.pow(1024, index);

  return `${value.toFixed(
    index === 0 ? 0 : 2,
  )} ${units[index]}`;
};


export const createDownloadName = (
  fileName,
  suffix = "-edited",
) => {
  const baseName =
    getFileNameWithoutExtension(
      fileName || "document",
    );

  return `${baseName}${suffix}.pdf`;
};


export const getMimeType = (
  file,
) => {
  if (!file) {
    return "";
  }

  if (file.type) {
    return file.type;
  }

  const extension =
    getFileExtension(file.name);

  if (extension === "pdf") {
    return FILE_TYPES.PDF;
  }

  if (extension === "png") {
    return FILE_TYPES.IMAGE_PNG;
  }

  if (
    extension === "jpg" ||
    extension === "jpeg"
  ) {
    return FILE_TYPES.IMAGE_JPEG;
  }

  if (extension === "webp") {
    return FILE_TYPES.IMAGE_WEBP;
  }

  if (extension === "gif") {
    return FILE_TYPES.IMAGE_GIF;
  }

  if (extension === "svg") {
    return FILE_TYPES.IMAGE_SVG;
  }

  return "";
};


export {
  ACCEPTED_FILE_TYPES,
  ACCEPTED_IMAGE_TYPES,
};