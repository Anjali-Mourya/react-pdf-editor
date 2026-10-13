import {
  useEffect,
  useRef,
  useState,
} from "react";

import SelectionBox from "./SelectionBox";
import TextEditor from "./TextEditor";

import {
  screenToEditor,
} from "../../utils/coordinateUtils";

import {
  createHighlightElement,
} from "../../types/editorModals";

function EditorCanvas({
  elements,
  selectedElementId,
  activeTool,
  scale,
  currentPage,
  onSelect,
  onDelete,
  onAddText,
  onAddElement,
  onUpdateElement,
  selectedPdfText,
  onSelectPdfText,
  onRemovePdfText,
    eraserColor = "#FFFFFF",
  children,
}) {
  const [editingTextId, setEditingTextId] =
    useState(null);

  const [interaction, setInteraction] =
    useState(null);

  const dragStartedRef =
    useRef(false);

  const canvasRef =
    useRef(null);

  const selectedElement =
    elements.find(
      (element) =>
        element.id ===
        selectedElementId,
    ) || null;

  // --------------------------------------------------
  // SELECT ELEMENT
  // --------------------------------------------------

  const selectElement = (element) => {
    if (!element) return;

    onSelect(element.id);
    onSelectPdfText(null);
  };

  // --------------------------------------------------
  // ANNOTATION START
  // --------------------------------------------------

 const handleAnnotationPointerDown = (event) => {
  if (
    activeTool !== "highlight" &&
    activeTool !== "erase"
  ) {
    return false;
  }

  // Don't draw over an existing editor element.
  if (
    event.target.closest(
      "[data-editor-element='true']"
    )
  ) {
    return false;
  }

  event.preventDefault();
  event.stopPropagation();

  const canvas = canvasRef.current;
  if (!canvas) return false;

  const rect = canvas.getBoundingClientRect();

  const start = screenToEditor({
    clientX: event.clientX,
    clientY: event.clientY,
    rect,
    scale,
  });

  setInteraction({
    type: "create-annotation",
    annotationType: activeTool,
    startX: start.x,
    startY: start.y,
    currentX: start.x,
    currentY: start.y,
  });

  return true;
};

  // --------------------------------------------------
  // ELEMENT POINTER DOWN
  // --------------------------------------------------

  const handleElementPointerDown = (
    event,
    element,
  ) => {
    if (activeTool !== "select") {
      return;
    }

    event.stopPropagation();

    selectElement(element);

    dragStartedRef.current = false;

    // If currently editing this text,
    // don't start a movement interaction.
    if (
      editingTextId ===
      element.id
    ) {
      setInteraction(null);
      return;
    }

    setInteraction({
      type: "pending-move",
      elementId: element.id,
      startX: event.clientX,
      startY: event.clientY,
      originalX: element.x,
      originalY: element.y,
    });
  };

  // --------------------------------------------------
  // DOUBLE CLICK → TEXT EDITING
  // --------------------------------------------------

  const handleElementDoubleClick = (
    event,
    element,
  ) => {
    event.stopPropagation();

    if (element.type !== "text") {
      return;
    }

    selectElement(element);

    setInteraction(null);
    dragStartedRef.current = false;

    setEditingTextId(element.id);
  };

  // --------------------------------------------------
  // EDIT BUTTON
  // --------------------------------------------------

  const handleEdit = (element) => {
    if (!element) return;

    if (element.type !== "text") {
      return;
    }

    selectElement(element);

    setInteraction(null);
    dragStartedRef.current = false;

    setEditingTextId(element.id);
  };

  // --------------------------------------------------
  // FINISH TEXT EDITING
  // --------------------------------------------------

  const finishTextEditing = () => {
    setEditingTextId(null);
    setInteraction(null);
    dragStartedRef.current = false;
  };

  // --------------------------------------------------
  // RESIZE START
  // --------------------------------------------------

  const handleResizeStart = (
    event,
    position,
    element,
  ) => {
    if (!element) return;

    event.preventDefault();
    event.stopPropagation();

    dragStartedRef.current = true;

    selectElement(element);

    setInteraction({
      type: "resize",
      elementId: element.id,
      position,
      startX: event.clientX,
      startY: event.clientY,
      originalX: element.x,
      originalY: element.y,
      originalWidth: element.width,
      originalHeight: element.height,
    });
  };

  // --------------------------------------------------
  // ROTATE START
  // --------------------------------------------------

  const handleRotateStart = (
    event,
    element,
  ) => {
    if (!element) return;

    event.preventDefault();
    event.stopPropagation();

    dragStartedRef.current = true;

    selectElement(element);

   const rect = canvasRef.current?.getBoundingClientRect();

if (!rect) return;

const centerX =
  rect.left +
  (element.x + element.width / 2) * scale;

const centerY =
  rect.top +
  (element.y + element.height / 2) * scale;

    const startAngle =
      Math.atan2(
        event.clientY - centerY,
        event.clientX - centerX,
      ) *
      (180 / Math.PI);

    setInteraction({
      type: "rotate",
      elementId: element.id,
      centerX,
      centerY,
      startAngle,
      originalRotation:
        element.rotation || 0,
    });
  };

  // --------------------------------------------------
  // POINTER MOVE
  // --------------------------------------------------

  useEffect(() => {
    if (!interaction) {
      return;
    }

    const handlePointerMove = (
      event,
    ) => {
      // ----------------------------------------------
      // CREATE HIGHLIGHT
      // ----------------------------------------------

      if (
        interaction.type ===
        "create-annotation"
      ) {
        const canvas =
          canvasRef.current;

        if (!canvas) {
          return;
        }

        const rect =
          canvas.getBoundingClientRect();

        const current =
          screenToEditor({
            clientX: event.clientX,
            clientY: event.clientY,
            rect,
            scale,
          });

        setInteraction(
          (previous) => ({
            ...previous,
            currentX: current.x,
            currentY: current.y,
          }),
        );

        return;
      }

      // ----------------------------------------------
      // PENDING MOVE
      // ----------------------------------------------

      if (
        interaction.type ===
        "pending-move"
      ) {
        const deltaX =
          event.clientX -
          interaction.startX;

        const deltaY =
          event.clientY -
          interaction.startY;

        const distance =
          Math.sqrt(
            deltaX * deltaX +
              deltaY * deltaY,
          );

        // Require at least 4px movement
        // before converting click into drag.
        if (distance < 4) {
          return;
        }

        dragStartedRef.current = true;

        setInteraction(
          (previous) => ({
            ...previous,
            type: "move",
          }),
        );

        return;
      }

      // ----------------------------------------------
      // MOVE
      // ----------------------------------------------

      if (
        interaction.type ===
        "move"
      ) {
        const deltaX =
          (event.clientX -
            interaction.startX) /
          scale;

        const deltaY =
          (event.clientY -
            interaction.startY) /
          scale;

        onUpdateElement(
          interaction.elementId,
          {
            x:
              interaction.originalX +
              deltaX,

            y:
              interaction.originalY +
              deltaY,
          },
        );

        return;
      }

      // ----------------------------------------------
      // RESIZE
      // ----------------------------------------------

      if (
        interaction.type ===
        "resize"
      ) {
        const deltaX =
          (event.clientX -
            interaction.startX) /
          scale;

        const deltaY =
          (event.clientY -
            interaction.startY) /
          scale;

        const {
          position,
          originalX,
          originalY,
          originalWidth,
          originalHeight,
          elementId,
        } = interaction;

        const minimumSize = 30;

        let x = originalX;
        let y = originalY;

        let width =
          originalWidth;

        let height =
          originalHeight;

        // RIGHT SIDE / RIGHT CORNERS

        if (
          position.includes(
            "right",
          )
        ) {
          width = Math.max(
            minimumSize,
            originalWidth +
              deltaX,
          );
        }

        // LEFT SIDE / LEFT CORNERS

        if (
          position.includes(
            "left",
          )
        ) {
          width = Math.max(
            minimumSize,
            originalWidth -
              deltaX,
          );

          x =
            originalX +
            originalWidth -
            width;
        }

        // BOTTOM SIDE / BOTTOM CORNERS

        if (
          position.includes(
            "bottom",
          )
        ) {
          height = Math.max(
            minimumSize,
            originalHeight +
              deltaY,
          );
        }

        // TOP SIDE / TOP CORNERS

        if (
          position.includes(
            "top",
          )
        ) {
          height = Math.max(
            minimumSize,
            originalHeight -
              deltaY,
          );

          y =
            originalY +
            originalHeight -
            height;
        }

        onUpdateElement(
          elementId,
          {
            x,
            y,
            width,
            height,
          },
        );

        return;
      }

      // ----------------------------------------------
      // ROTATE
      // ----------------------------------------------

      if (
        interaction.type ===
        "rotate"
      ) {
        const currentAngle =
          Math.atan2(
            event.clientY -
              interaction.centerY,
            event.clientX -
              interaction.centerX,
          ) *
          (180 / Math.PI);

        let difference =
          currentAngle -
          interaction.startAngle;

        if (difference > 180) {
          difference -= 360;
        }

        if (difference < -180) {
          difference += 360;
        }

        onUpdateElement(
          interaction.elementId,
          {
            rotation:
              interaction.originalRotation +
              difference,
          },
        );
      }
    };

    // ------------------------------------------------
    // POINTER UP
    // ------------------------------------------------

    
const handlePointerUp = () => {
  if (interaction.type === "create-annotation") {
    const x = Math.min(
      interaction.startX,
      interaction.currentX
    );
    const y = Math.min(
      interaction.startY,
      interaction.currentY
    );
    const width = Math.abs(
      interaction.currentX - interaction.startX
    );
    const height = Math.abs(
      interaction.currentY - interaction.startY
    );

    if (width >= 5 && height >= 5) {
      const id =
        typeof crypto !== "undefined" &&
        crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random()}`;

      if (interaction.annotationType === "highlight") {
        onAddElement?.(
          createHighlightElement({
            id,
            pageNumber: currentPage,
            x,
            y,
            width,
            height,
            color: "#FFFF00",
            opacity: 0.4,
          })
        );
      } else if (interaction.annotationType === "erase") {
        onAddElement?.({
          id,
          type: "erase",
          pageNumber: currentPage,
          x,
          y,
          width,
          height,
          rotation: 0,
          style: {
            backgroundColor: eraserColor,
            opacity: 1,
          },
        });
      }
    }
  }

  setInteraction(null);
  dragStartedRef.current = false;
};

    window.addEventListener(
      "pointermove",
      handlePointerMove,
    );

    window.addEventListener(
      "pointerup",
      handlePointerUp,
    );

    return () => {
      window.removeEventListener(
        "pointermove",
        handlePointerMove,
      );

      window.removeEventListener(
        "pointerup",
        handlePointerUp,
      );
    };
  }, [
    interaction,
    scale,
    currentPage,
    onUpdateElement,
    onAddElement,
      eraserColor,
  ]);

  // --------------------------------------------------
  // CANVAS CLICK
  // --------------------------------------------------

  const handleCanvasClick = (
    event,
  ) => {
    // Add Text tool

    if (activeTool === "text") {
      const coordinates =
        screenToEditor({
          clientX:
            event.clientX,

          clientY:
            event.clientY,

          rect:
            event.currentTarget.getBoundingClientRect(),

          scale,
        });

      onAddText(
        coordinates.x,
        coordinates.y,
      );

      return;
    }

    // Ignore clicks from child elements.

    if (
      event.target !==
      event.currentTarget
    ) {
      return;
    }

    // Empty canvas click.

    onSelect(null);
    onSelectPdfText(null);

    setEditingTextId(null);
    setInteraction(null);

    dragStartedRef.current = false;
  };

  // --------------------------------------------------
  // ELEMENT RENDERING
  // --------------------------------------------------

  const renderElement = (
    element,
  ) => {
    const isSelected =
      selectedElementId ===
      element.id;

    const isEditing =
      editingTextId ===
      element.id;

    const elementStyle =
      element.style || {};

    // ----------------------------------------------
    // TEXT
    // ----------------------------------------------
if (element.type === "erase") {
  return (
    <div
      className="h-full w-full"
      style={{
        backgroundColor:
          element.style?.backgroundColor ??
          "#FFFFFF",
        opacity: 1,
      }}
    />
  );
}
    if (element.type === "text") {
      return (
        <>
          <div
            className={`h-full w-full overflow-hidden whitespace-pre-wrap p-2 ${
              isEditing
                ? "pointer-events-none opacity-0"
                : ""
            }`}
            style={{
              fontSize:
                (elementStyle.fontSize ||
                  18) *
                scale,

              fontFamily:
                elementStyle.fontFamily ||
                "Arial",

              fontWeight:
                elementStyle.fontWeight ||
                "400",

              fontStyle:
                elementStyle.fontStyle ||
                "normal",

              textDecoration:
                elementStyle.textDecoration ||
                "none",

              color:
                elementStyle.color ||
                "#111827",

              backgroundColor:
                elementStyle.backgroundColor ||
                "transparent",

              textAlign:
                elementStyle.textAlign ||
                "left",
            }}
          >
            {element.text}
          </div>

          {isEditing && (
            <TextEditor
              element={{
                ...element,
                style: {
                  ...elementStyle,
                  fontSize:
                    (elementStyle.fontSize ||
                      18) *
                    scale,
                },
              }}
              onChange={(text) => {
                onUpdateElement(
                  element.id,
                  { text },
                );
              }}
              onFinish={
                finishTextEditing
              }
            />
          )}
        </>
      );
    }

    // ----------------------------------------------
    // IMAGE
    // ----------------------------------------------


    // ----------------------------------------------
    // IMAGE
    // ----------------------------------------------
    if (element.type === "image") {
      const crop = {
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        ...(element.crop ?? {}),
      };

      return (
        <div className="h-full w-full overflow-hidden">
          <img
            src={element.src}
            alt=""
            className="h-full w-full object-contain"
            style={{
              opacity: element.opacity ?? 1,
              clipPath: `inset(${crop.top}% ${crop.right}% ${crop.bottom}% ${crop.left}%)`,
            }}
            draggable={false}
          />
        </div>
      );
    }

    // ----------------------------------------------
    // SHAPE
    // ----------------------------------------------

    if (element.type === "shape") {
      return (
        <div
          className="h-full w-full"
          style={{
            backgroundColor:
              elementStyle.fill ||
              "transparent",

            border: `${
              (elementStyle.strokeWidth ||
                2) *
              scale
            }px solid ${
              elementStyle.stroke ||
              "#111827"
            }`,

            opacity:
              elementStyle.opacity ??
              1,

            borderRadius:
              element.shape ===
              "circle"
                ? "50%"
                : element.shape ===
                    "rounded-rectangle"
                  ? "12px"
                  : "0",
          }}
        />
      );
    }

    // ----------------------------------------------
    // HIGHLIGHT
    // ----------------------------------------------

    if (
      element.type ===
      "highlight"
    ) {
      return (
        <div
          className="h-full w-full"
          style={{
            backgroundColor:
              elementStyle.backgroundColor ||
              elementStyle.color ||
              "#FFFF00",

            opacity:
              elementStyle.opacity ??
              0.4,
          }}
        />
      );
    }

    // ----------------------------------------------
    // UNDERLINE
    // ----------------------------------------------

    if (
      element.type ===
      "underline"
    ) {
      return (
        <div className="relative h-full w-full">
          <div
            className="absolute bottom-0 left-0 right-0"
            style={{
              height: Math.max(
                1,
                (elementStyle.strokeWidth ||
                  2) *
                  scale,
              ),

              backgroundColor:
                elementStyle.color ||
                "#111827",
            }}
          />
        </div>
      );
    }

    // ----------------------------------------------
    // STRIKETHROUGH
    // ----------------------------------------------

    if (
      element.type ===
      "strikethrough"
    ) {
      return (
        <div className="relative h-full w-full">
          <div
            className="absolute left-0 right-0 top-1/2 -translate-y-1/2"
            style={{
              height: Math.max(
                1,
                (elementStyle.strokeWidth ||
                  2) *
                  scale,
              ),

              backgroundColor:
                elementStyle.color ||
                "#111827",
            }}
          />
        </div>
      );
    }

    // ----------------------------------------------
    // DRAWING
    // ----------------------------------------------

    if (
      element.type ===
      "drawing"
    ) {
      const points =
        element.points || [];

      if (points.length < 2) {
        return null;
      }

      const path = points
        .map(
          (point, index) =>
            `${
              index === 0
                ? "M"
                : "L"
            } ${
              point.x * scale
            } ${
              point.y * scale
            }`,
        )
        .join(" ");

      return (
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        >
          <path
            d={path}
            fill="none"
            stroke={
              elementStyle.color ||
              "#111827"
            }
            strokeWidth={
              (elementStyle.strokeWidth ||
                2) *
              scale
            }
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={
              elementStyle.opacity ??
              1
            }
          />
        </svg>
      );
    }

    // ----------------------------------------------
    // SIGNATURE
    // ----------------------------------------------

    if (
      element.type ===
      "signature"
    ) {
      return (
        <img
          src={element.src}
          alt="Signature"
          className="h-full w-full object-contain"
          draggable={false}
          style={{
            opacity:
              element.opacity ??
              1,
          }}
        />
      );
    }

    // ----------------------------------------------
    // STAMP
    // ----------------------------------------------

    if (
      element.type ===
      "stamp"
    ) {
      return (
        <div
          className="flex h-full w-full items-center justify-center rounded border-2 px-2 text-center font-bold"
          style={{
            color:
              elementStyle.color ||
              "#16A34A",

            borderColor:
              elementStyle.borderColor ||
              elementStyle.color ||
              "#16A34A",

            backgroundColor:
              elementStyle.backgroundColor ||
              "transparent",

            opacity:
              elementStyle.opacity ??
              1,
          }}
        >
          {element.text}
        </div>
      );
    }

    // ----------------------------------------------
    // LINK
    // ----------------------------------------------

    if (
      element.type ===
      "link"
    ) {
      return (
        <div
          className="flex h-full w-full items-center overflow-hidden px-1"
          style={{
            color:
              elementStyle.color ||
              "#2563EB",

            backgroundColor:
              elementStyle.backgroundColor ||
              "transparent",

            textDecoration:
              elementStyle.textDecoration ||
              "underline",
          }}
        >
          {element.text ||
            element.url ||
            "Link"}
        </div>
      );
    }

    // ----------------------------------------------
    // REDACT
    // ----------------------------------------------

    if (
      element.type ===
      "redact"
    ) {
      return (
        <div
          className="h-full w-full"
          style={{
            backgroundColor:
              elementStyle.backgroundColor ||
              "#000000",

            opacity:
              elementStyle.opacity ??
              1,
          }}
        />
      );
    }

    return null;
  };

  // --------------------------------------------------
  // HIGHLIGHT PREVIEW
  // --------------------------------------------------

  const renderHighlightPreview =
    () => {
      if (
        !interaction ||
        interaction.type !==
          "create-annotation"
      ) {
        return null;
      }

      const x = Math.min(
        interaction.startX,
        interaction.currentX,
      );

      const y = Math.min(
        interaction.startY,
        interaction.currentY,
      );

      const width = Math.abs(
        interaction.currentX -
          interaction.startX,
      );

      const height = Math.abs(
        interaction.currentY -
          interaction.startY,
      );

      return (
        <div
          className="pointer-events-none absolute z-40"
          style={{
            left: x * scale,
            top: y * scale,
            width: width * scale,
            height: height * scale,
           
backgroundColor:
  interaction.annotationType === "erase"
    ? eraserColor
    : "#FFFF00",

opacity:
  interaction.annotationType === "erase"
    ? 1
    : 0.4,

border:
  interaction.annotationType === "erase"
    ? "1px dashed #64748b"
    : "1px dashed rgba(234, 179, 8, 0.8)",
          }}
        />
      );
    };

    

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <div
      ref={canvasRef}
      data-editor-canvas="true"
     className={`relative inline-block ${
  activeTool === "text"
    ? "cursor-text"
    : activeTool === "highlight" ||
        activeTool === "erase"
      ? "cursor-crosshair"
      : ""
}`}
      onPointerDown={
        handleAnnotationPointerDown
      }
      onClick={
        handleCanvasClick
      }
    >
      {children}

      {elements.map(
        (element) => {
          const isSelected =
            selectedElementId ===
            element.id;

          const isEditing =
            editingTextId ===
            element.id;

          return (
            <div
              key={element.id}
              data-editor-element="true"
              className={`absolute ${
                isSelected
                  ? "z-30"
                  : "z-20"
              }`}
              style={{
                left:
                  element.x *
                  scale,

                top:
                  element.y *
                  scale,

                width:
                  element.width
                    ? element.width *
                      scale
                    : undefined,

                height:
                  element.height
                    ? element.height *
                      scale
                    : undefined,

                transform: `rotate(${
                  element.rotation ||
                  0
                }deg)`,

                transformOrigin:
                  "center",
              }}
              onPointerDown={(
                event,
              ) =>
                handleElementPointerDown(
                  event,
                  element,
                )
              }
              onClick={(event) => {
                event.stopPropagation();

                if (
                  activeTool !==
                  "select"
                ) {
                  return;
                }

                selectElement(
                  element,
                );
              }}
              onDoubleClick={(
                event,
              ) =>
                handleElementDoubleClick(
                  event,
                  element,
                )
              }
            >
              {renderElement(
                element,
              )}

              {isSelected && (
                <SelectionBox
                  element={element}
                  isEditing={
                    isEditing
                  }
                  onDelete={() => {
                    setEditingTextId(
                      null,
                    );

                    onDelete(
                      element.id,
                    );
                  }}
                  onResizeStart={(
                    event,
                    position,
                  ) =>
                    handleResizeStart(
                      event,
                      position,
                      element,
                    )
                  }
                  onRotateStart={(
                    event,
                  ) =>
                    handleRotateStart(
                      event,
                      element,
                    )
                  }
                  onEdit={() =>
                    handleEdit(
                      element,
                    )
                  }
                />
              )}
            </div>
          );
        },
      )}

      {renderHighlightPreview()}

      {/* Selected existing PDF text */}

      {selectedPdfText && (
        <div
          className="pointer-events-none absolute z-40 border-2 border-red-500 bg-red-100/20"
          style={{
            left:
              selectedPdfText.x,

            top:
              selectedPdfText.y,

            width:
              selectedPdfText.width,

            height:
              selectedPdfText.height,
          }}
        >
          <button
            type="button"
            className="pointer-events-auto absolute -right-3 -top-3 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-xs text-white shadow hover:bg-red-600"
            onPointerDown={(
              event,
            ) => {
              event.stopPropagation();
            }}
            onClick={(event) => {
              event.stopPropagation();

              onRemovePdfText(
                selectedPdfText.id,
              );
            }}
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}

export default EditorCanvas;