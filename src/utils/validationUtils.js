export const isDefined = (
  value,
) => {
  return (
    value !== undefined &&
    value !== null
  );
};


export const isNumber = (
  value,
) => {
  return (
    typeof value === "number" &&
    Number.isFinite(value)
  );
};


export const isPositiveNumber = (
  value,
) => {
  return (
    isNumber(value) &&
    value > 0
  );
};


export const isNonNegativeNumber = (
  value,
) => {
  return (
    isNumber(value) &&
    value >= 0
  );
};


export const isString = (
  value,
) => {
  return (
    typeof value === "string"
  );
};


export const isNonEmptyString = (
  value,
) => {
  return (
    isString(value) &&
    value.trim().length > 0
  );
};


export const isArray = (
  value,
) => {
  return Array.isArray(value);
};


export const isObject = (
  value,
) => {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value)
  );
};


export const isValidId = (
  id,
) => {
  return (
    typeof id === "string" &&
    id.trim().length > 0
  );
};


export const isValidPageNumber = (
  pageNumber,
  totalPages,
) => {
  return (
    Number.isInteger(
      pageNumber,
    ) &&
    pageNumber >= 1 &&
    Number.isInteger(
      totalPages,
    ) &&
    pageNumber <= totalPages
  );
};


export const isValidScale = (
  scale,
) => {
  return (
    isNumber(scale) &&
    scale > 0
  );
};


export const isValidDimensions = ({
  width,
  height,
}) => {
  return (
    isPositiveNumber(width) &&
    isPositiveNumber(height)
  );
};


export const isValidPosition = ({
  x,
  y,
}) => {
  return (
    isNumber(x) &&
    isNumber(y)
  );
};


export const isValidElementBounds = ({
  x,
  y,
  width,
  height,
}) => {
  return (
    isValidPosition({
      x,
      y,
    }) &&
    isValidDimensions({
      width,
      height,
    })
  );
};


export const isValidOpacity = (
  opacity,
) => {
  return (
    isNumber(opacity) &&
    opacity >= 0 &&
    opacity <= 1
  );
};


export const isValidRotation = (
  rotation,
) => {
  return (
    isNumber(rotation) &&
    rotation % 90 === 0
  );
};


export const isValidElementType = (
  type,
) => {
  const validTypes = [
    "text",
    "image",
    "shape",
    "highlight",
    "underline",
    "strikethrough",
    "drawing",
    "signature",
    "stamp",
    "link",
    "redact",
  ];

  return validTypes.includes(
    type,
  );
};


export const validateElement = (
  element,
) => {
  if (!element) {
    return {
      valid: false,
      errors: [
        "Element is required.",
      ],
    };
  }

  const errors = [];

  if (
    !isValidId(element.id)
  ) {
    errors.push(
      "Element ID is required.",
    );
  }

  if (
    !isValidElementType(
      element.type,
    )
  ) {
    errors.push(
      "Invalid element type.",
    );
  }

  if (
    !isNumber(
      element.pageNumber,
    ) ||
    element.pageNumber < 1
  ) {
    errors.push(
      "Invalid page number.",
    );
  }

  if (
    !isValidPosition({
      x: element.x,
      y: element.y,
    })
  ) {
    errors.push(
      "Invalid element position.",
    );
  }

  /*
   * Drawing elements use points instead
   * of a normal width/height box.
   */
  if (
    element.type !==
    "drawing"
  ) {
    if (
      !isValidDimensions({
        width: element.width,
        height: element.height,
      })
    ) {
      errors.push(
        "Invalid element dimensions.",
      );
    }
  }

  if (
    isDefined(element.opacity) &&
    !isValidOpacity(
      element.opacity,
    )
  ) {
    errors.push(
      "Invalid opacity.",
    );
  }

  return {
    valid:
      errors.length === 0,

    errors,
  };
};


export const validateElements = (
  elements = [],
) => {
  if (
    !Array.isArray(elements)
  ) {
    return {
      valid: false,
      errors: [
        "Elements must be an array.",
      ],
    };
  }

  const errors = [];

  elements.forEach(
    (element, index) => {
      const result =
        validateElement(
          element,
        );

      if (!result.valid) {
        result.errors.forEach(
          (error) => {
            errors.push(
              `Element ${index + 1}: ${error}`,
            );
          },
        );
      }
    },
  );

  return {
    valid:
      errors.length === 0,

    errors,
  };
};


export const assertValidElement = (
  element,
) => {
  const result =
    validateElement(
      element,
    );

  if (!result.valid) {
    throw new Error(
      result.errors.join(
        " ",
      ),
    );
  }

  return true;
};