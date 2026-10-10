import {
  isImageFile,
} from "./fileUtils";


export const getImageDimensions = (
  src,
) => {
  return new Promise(
    (resolve, reject) => {
      if (!src) {
        reject(
          new Error(
            "Image source is required.",
          ),
        );
        return;
      }

      const image =
        new Image();

      image.onload = () => {
        resolve({
          width:
            image.naturalWidth ||
            image.width,

          height:
            image.naturalHeight ||
            image.height,
        });
      };

      image.onerror = () => {
        reject(
          new Error(
            "Unable to load image.",
          ),
        );
      };

      image.src = src;
    },
  );
};


export const getImageAspectRatio = ({
  width,
  height,
}) => {
  if (
    !width ||
    !height
  ) {
    return 1;
  }

  return width / height;
};


export const calculateContainSize = ({
  sourceWidth,
  sourceHeight,
  maxWidth,
  maxHeight,
}) => {
  if (
    !sourceWidth ||
    !sourceHeight
  ) {
    return {
      width: maxWidth,
      height: maxHeight,
    };
  }

  const ratio =
    sourceWidth /
    sourceHeight;

  let width = maxWidth;
  let height =
    width / ratio;

  if (
    height >
    maxHeight
  ) {
    height = maxHeight;
    width =
      height * ratio;
  }

  return {
    width,
    height,
  };
};


export const calculateCoverSize = ({
  sourceWidth,
  sourceHeight,
  targetWidth,
  targetHeight,
}) => {
  if (
    !sourceWidth ||
    !sourceHeight
  ) {
    return {
      width: targetWidth,
      height: targetHeight,
    };
  }

  const ratio =
    sourceWidth /
    sourceHeight;

  let width = targetWidth;
  let height =
    width / ratio;

  if (
    height <
    targetHeight
  ) {
    height = targetHeight;
    width =
      height * ratio;
  }

  return {
    width,
    height,
  };
};


export const calculateImagePosition = ({
  containerWidth,
  containerHeight,
  imageWidth,
  imageHeight,
  position = "center",
}) => {
  let x = 0;
  let y = 0;

  switch (position) {
    case "top-left":
      x = 0;
      y = 0;
      break;

    case "top-center":
      x =
        (containerWidth -
          imageWidth) /
        2;
      y = 0;
      break;

    case "top-right":
      x =
        containerWidth -
        imageWidth;
      y = 0;
      break;

    case "center-left":
      x = 0;
      y =
        (containerHeight -
          imageHeight) /
        2;
      break;

    case "center-right":
      x =
        containerWidth -
        imageWidth;
      y =
        (containerHeight -
          imageHeight) /
        2;
      break;

    case "bottom-left":
      x = 0;
      y =
        containerHeight -
        imageHeight;
      break;

    case "bottom-center":
      x =
        (containerWidth -
          imageWidth) /
        2;
      y =
        containerHeight -
        imageHeight;
      break;

    case "bottom-right":
      x =
        containerWidth -
        imageWidth;
      y =
        containerHeight -
        imageHeight;
      break;

    case "center":
    default:
      x =
        (containerWidth -
          imageWidth) /
        2;
      y =
        (containerHeight -
          imageHeight) /
        2;
      break;
  }

  return {
    x,
    y,
  };
};


export const resizeImageElement = ({
  width,
  height,
  newWidth,
  keepAspectRatio = true,
}) => {
  if (
    !keepAspectRatio ||
    !width ||
    !height
  ) {
    return {
      width: newWidth,
      height,
    };
  }

  const ratio =
    height / width;

  return {
    width: newWidth,
    height:
      newWidth * ratio,
  };
};


export const getImageDataUrl = (
  file,
) => {
  return new Promise(
    (resolve, reject) => {
      if (!file) {
        reject(
          new Error(
            "No image file provided.",
          ),
        );
        return;
      }

      if (!isImageFile(file)) {
        reject(
          new Error(
            "The selected file is not a supported image.",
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
              "Unable to read image.",
            ),
        );
      };

      reader.readAsDataURL(file);
    },
  );
};


export const loadImage = (
  src,
) => {
  return new Promise(
    (resolve, reject) => {
      if (!src) {
        reject(
          new Error(
            "Image source is required.",
          ),
        );
        return;
      }

      const image =
        new Image();

      image.onload = () => {
        resolve(image);
      };

      image.onerror = () => {
        reject(
          new Error(
            "Unable to load image.",
          ),
        );
      };

      image.src = src;
    },
  );
};


export const imageToDataUrl = async (
  image,
  type = "image/png",
  quality = 1,
) => {
  if (!image) {
    throw new Error(
      "Image is required.",
    );
  }

  const canvas =
    document.createElement(
      "canvas",
    );

  canvas.width =
    image.naturalWidth ||
    image.width;

  canvas.height =
    image.naturalHeight ||
    image.height;

  const context =
    canvas.getContext("2d");

  if (!context) {
    throw new Error(
      "Unable to create canvas context.",
    );
  }

  context.drawImage(
    image,
    0,
    0,
  );

  return canvas.toDataURL(
    type,
    quality,
  );
};


export const getSupportedImageType = (
  file,
) => {
  if (!file) {
    return null;
  }

  const type =
    file.type?.toLowerCase();

  const supportedTypes = [
    "image/png",
    "image/jpeg",
    "image/webp",
    "image/gif",
    "image/svg+xml",
  ];

  if (
    supportedTypes.includes(type)
  ) {
    return type;
  }

  return null;
};