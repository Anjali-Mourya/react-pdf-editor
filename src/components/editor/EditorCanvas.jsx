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



const SHAPE_TOOLS = {
  "shape-rectangle": "rectangle",
  "shape-rounded-rectangle": "rounded-rectangle",
  "shape-circle": "circle",
  "shape-ellipse": "ellipse",
  "shape-triangle": "triangle",
  "shape-diamond": "diamond",
  "shape-star": "star",
  "shape-polygon": "polygon",
  "shape-line": "line",
  "shape-arrow": "arrow",
  "shape-double-arrow": "double-arrow",
  "shape-dashed-line": "dashed-line",
  "shape-dotted-line": "dotted-line",
};

function isShapeTool(tool) {
  return Object.prototype.hasOwnProperty.call(
    SHAPE_TOOLS,
    tool
  );
}

function makeId() {
  return (
    typeof crypto !== "undefined" &&
      crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random()}`
  );
}


function getStarPoints() {
  const points = [];

  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI * i) / 5 - Math.PI / 2;
    const radius = i % 2 === 0 ? 46 : 20;

    points.push(
      `${50 + Math.cos(angle) * radius},${50 + Math.sin(angle) * radius
      }`
    );
  }

  return points.join(" ");
}

function ShapeGraphic({
  shape,
  style = {},
  flipX = false,
  flipY = false,
}) {
  const stroke = style.stroke || "#111827";
  const strokeWidth = style.strokeWidth ?? 2;
  const fill = style.fill || "transparent";

  const dashArray =
    shape === "dashed-line"
      ? "8 5"
      : shape === "dotted-line"
        ? "1 5"
        : undefined;

  const lineStartX = flipX ? 100 : 0;
  const lineEndX = flipX ? 0 : 100;
  const lineStartY = flipY ? 100 : 0;
  const lineEndY = flipY ? 0 : 100;

  const common = {
    stroke,
    strokeWidth,
    strokeLinejoin: "round",
    strokeLinecap:
      shape.includes("line") ||
        shape === "arrow" ||
        shape === "double-arrow"
        ? "round"
        : "butt",
    fill,
    vectorEffect: "non-scaling-stroke",
  };

  if (
    shape === "line" ||
    shape === "dashed-line" ||
    shape === "dotted-line"
  ) {
    return (
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="h-full w-full overflow-visible"
      >
        <line
          x1={lineStartX}
          y1={lineStartY}
          x2={lineEndX}
          y2={lineEndY}
          {...common}
          strokeDasharray={dashArray}
          fill="none"
        />
      </svg>
    );
  }

  if (shape === "arrow" || shape === "double-arrow") {
    const x1 = lineStartX;
    const y1 = lineStartY;
    const x2 = lineEndX;
    const y2 = lineEndY;

    return (
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="h-full w-full overflow-visible"
      >
        <line
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          {...common}
          fill="none"
        />
        <polygon
          points={`${x2},${y2} ${x2 - (flipX ? -12 : 12)
            },${y2 - 6} ${x2 - (flipX ? -12 : 12)
            },${y2 + 6}`}
          fill={stroke}
          stroke="none"
        />
        {shape === "double-arrow" && (
          <polygon
            points={`${x1},${y1} ${x1 + (flipX ? -12 : 12)
              },${y1 - 6} ${x1 + (flipX ? -12 : 12)
              },${y1 + 6}`}
            fill={stroke}
            stroke="none"
          />
        )}
      </svg>
    );
  }

  let graphic;

  switch (shape) {
    case "circle":
    case "ellipse":
      graphic = (
        <ellipse
          cx="50"
          cy="50"
          rx="46"
          ry="46"
          {...common}
        />
      );
      break;

    case "triangle":
      graphic = (
        <polygon
          points="50,4 96,94 4,94"
          {...common}
        />
      );
      break;

    case "diamond":
      graphic = (
        <polygon
          points="50,3 97,50 50,97 3,50"
          {...common}
        />
      );
      break;

    case "star":
      graphic = (
        <polygon
          points={getStarPoints()}
          {...common}
        />
      );
      break;

    case "polygon":
      graphic = (
        <polygon
          points="25,5 75,5 98,50 75,95 25,95 2,50"
          {...common}
        />
      );
      break;

    case "rounded-rectangle":
      graphic = (
        <rect
          x="2"
          y="2"
          width="96"
          height="96"
          rx="12"
          {...common}
        />
      );
      break;

    case "rectangle":
    default:
      graphic = (
        <rect
          x="2"
          y="2"
          width="96"
          height="96"
          {...common}
        />
      );
  }

  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="h-full w-full overflow-visible"
    >
      {graphic}
    </svg>
  );
}

function EditorCanvas({
  elements, selectedElementId, activeTool, scale, currentPage, onSelect, onDelete, onAddText, onAddElement, onUpdateElement,
  pendingSignatureSrc, onPlaceSignature, onPlaceTick, selectedPdfText, onSelectPdfText, onRemovePdfText, onRegionSelectionChange,
  onPdfCopyRegionChange, eraserColor = "#FFFFFF", children,
}) {
  const [editingTextId, setEditingTextId] = useState(null);
  const [interaction, setInteraction] = useState(null);
  const [regionSelection, setRegionSelection] = useState(null);
  const [pdfCopyRegion, setPdfCopyRegion] = useState(null);
  const dragStartedRef = useRef(false);
  const canvasRef = useRef(null);

  const updatePdfCopyRegion = (region) => {
    setPdfCopyRegion(region);
    onPdfCopyRegionChange?.(region);
  };

  const removePdfCopyRegion = () => {
    setPdfCopyRegion(null);
    onPdfCopyRegionChange?.(null);
    setInteraction(null);
  };
  // --------------------------------------------------
  // SELECT ELEMENT
  // --------------------------------------------------

  const selectElement = (element) => {
    if (!element) return;

    onSelect(element.id);
    onSelectPdfText(null);
  };

  // --------------------------------------------------
  // PDF COPY REGION MOVE / RESIZE
  // --------------------------------------------------

  const handlePdfRegionPointerDown = (
    event,
    type,
    position = null
  ) => {
    if (!pdfCopyRegion) return;

    event.preventDefault();
    event.stopPropagation();

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const point = screenToEditor({
      clientX: event.clientX,
      clientY: event.clientY,
      rect,
      scale,
    });

    setInteraction({
      type,
      position,
      startX: point.x,
      startY: point.y,
      originalRegion: { ...pdfCopyRegion },
    });
  };

  // --------------------------------------------------
  // ANNOTATION START
  // --------------------------------------------------

  const handleAnnotationPointerDown = (event) => {
    const isAnnotationTool =
      activeTool === "highlight" ||
      activeTool === "erase";

    const isShape = isShapeTool(activeTool);
    const isRegion = activeTool === "region-select";
    const isPdfCopyRegion = activeTool === "pdf-region-copy";

    if (
      !isAnnotationTool &&
      !isShape &&
      !isRegion &&
      !isPdfCopyRegion
    ) {
      return false;
    }

    // Allow annotation tools to work over pasted images.
    // Keep existing element protection for other tools.
    if (!isAnnotationTool && event.target.closest(
      "[data-editor-element='true']"
    )) {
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
      type: isPdfCopyRegion
        ? "create-pdf-copy-region"
        : isRegion
          ? "create-region"
          : isShape
            ? "create-shape"
            : "create-annotation",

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
      // MOVE / RESIZE PDF COPY REGION
      // ----------------------------------------------

      if (
        interaction.type === "move-pdf-copy-region" ||
        interaction.type === "resize-pdf-copy-region"
      ) {
        const rect = canvasRef.current?.getBoundingClientRect();
        if (!rect) return;

        const point = screenToEditor({
          clientX: event.clientX,
          clientY: event.clientY,
          rect,
          scale,
        });

        const original = interaction.originalRegion;

        let nextRegion = { ...original };

        if (interaction.type === "move-pdf-copy-region") {
          nextRegion.x =
            original.x + point.x - interaction.startX;

          nextRegion.y =
            original.y + point.y - interaction.startY;
        } else {
          let left = original.x;
          let top = original.y;
          let right = original.x + original.width;
          let bottom = original.y + original.height;

          if (interaction.position.includes("left")) {
            left = Math.min(
              point.x,
              right - 5
            );
          }

          if (interaction.position.includes("right")) {
            right = Math.max(
              point.x,
              left + 5
            );
          }

          if (interaction.position.includes("top")) {
            top = Math.min(
              point.y,
              bottom - 5
            );
          }

          if (interaction.position.includes("bottom")) {
            bottom = Math.max(
              point.y,
              top + 5
            );
          }

          nextRegion = {
            ...original,
            x: left,
            y: top,
            width: right - left,
            height: bottom - top,
          };
        }

        updatePdfCopyRegion(nextRegion);
        return;
      }
      // ----------------------------------------------
      // CREATE HIGHLIGHT
      // ----------------------------------------------

      if (
        interaction.type === "create-annotation" ||
        interaction.type === "create-shape" ||
        interaction.type === "create-region" ||
        interaction.type === "create-pdf-copy-region"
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
      if (
        interaction.type === "move-pdf-copy-region" ||
        interaction.type === "resize-pdf-copy-region"
      ) {
        setInteraction(null);
        dragStartedRef.current = false;
        return;
      }
      const isAnnotation =
        interaction.type === "create-annotation";

      const isShape =
        interaction.type === "create-shape";

      const isRegion =
        interaction.type === "create-region";
      const isPdfCopyRegion =
        interaction.type === "create-pdf-copy-region";

      if (isPdfCopyRegion) {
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
          const region = {
            x,
            y,
            width,
            height,
            pageNumber: currentPage,
          };

          setPdfCopyRegion(region);
          onPdfCopyRegionChange?.(region);
        }

        setInteraction(null);
        dragStartedRef.current = false;
        return;
      }

      if (isRegion) {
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
          const region = {
            x,
            y,
            width,
            height,
            pageNumber: currentPage,
          };

          setRegionSelection(region);
          onRegionSelectionChange?.(region);
        }

        setInteraction(null);
        dragStartedRef.current = false;
        return;
      }

      if (isAnnotation || isShape) {
        const dx =
          interaction.currentX - interaction.startX;

        const dy =
          interaction.currentY - interaction.startY;

        const x = Math.min(
          interaction.startX,
          interaction.currentX
        );

        const y = Math.min(
          interaction.startY,
          interaction.currentY
        );

        const width = Math.abs(dx);
        const height = Math.abs(dy);

        if (isShape) {
          const shape = SHAPE_TOOLS[interaction.annotationType];

          // Lines can be horizontal or vertical.
          const isLine = [
            "line",
            "arrow",
            "double-arrow",
            "dashed-line",
            "dotted-line",
          ].includes(shape);

          if (
            (isLine && (width >= 5 || height >= 5)) ||
            (!isLine && width >= 5 && height >= 5)
          ) {
            onAddElement?.({
              id: makeId(),
              type: "shape",
              shape,
              pageNumber: currentPage,
              x,
              y,
              width: Math.max(width, isLine ? 5 : 5),
              height: Math.max(height, isLine ? 4 : 5),
              rotation: 0,

              // Preserve the direction in which the line was drawn.
              flipX: dx < 0,
              flipY: dy < 0,

              style: {
                fill: "transparent",
                stroke: "#111827",
                strokeWidth: 2,
                opacity: 1,
              },
            });
          }
        } else if (width >= 5 && height >= 5) {
          const id = makeId();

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
    onRegionSelectionChange,
    onPdfCopyRegionChange,
    updatePdfCopyRegion,

  ]);

  // --------------------------------------------------
  // CANVAS CLICK
  // --------------------------------------------------

  const handleCanvasClick = (event) => {
    // Get the click position relative to the editor canvas.
    const coordinates = screenToEditor({
      clientX: event.clientX,
      clientY: event.clientY,
      rect: canvasRef.current.getBoundingClientRect(),
      scale,
    });

    // --------------------------------------------------
    // PLACE SIGNATURE
    // --------------------------------------------------
    if (activeTool === "signature-place") {
      if (pendingSignatureSrc && onPlaceSignature) {
        onPlaceSignature(
          coordinates.x,
          coordinates.y,
          pendingSignatureSrc
        );
      }

      return;
    }

    // --------------------------------------------------
    // PLACE TICK MARK
    // --------------------------------------------------
    if (activeTool === "tick") {
      if (onPlaceTick) {
        onPlaceTick(
          coordinates.x,
          coordinates.y
        );
      }

      return;
    }

    // --------------------------------------------------
    // ADD TEXT
    // --------------------------------------------------
    if (activeTool === "text") {
      onAddText(
        coordinates.x,
        coordinates.y
      );

      return;
    }
    // Ignore clicks from child elements.
    if (event.target !== event.currentTarget) {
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
            className={`h-full w-full overflow-hidden whitespace-pre-wrap p-2 ${isEditing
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
    if (element.type === "image") {
      const crop = {
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        ...(element.crop ?? {}),
      };


      return (
        <div
          className="h-full w-full overflow-hidden"
          style={{
            pointerEvents:
              activeTool === "highlight" ||
                activeTool === "erase"
                ? "none"
                : "auto",
          }}
        >
          <img
            src={element.src}
            alt=""
            className="h-full w-full object-contain"
            style={{
              opacity: element.opacity ?? 1,
              clipPath: `inset(${crop.top}% ${crop.right}% ${crop.bottom}% ${crop.left}%)`,
              pointerEvents: "none",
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
        <div className="h-full w-full">
          <ShapeGraphic
            shape={element.shape || "rectangle"}
            style={elementStyle}
            flipX={element.flipX}
            flipY={element.flipY}
          />
        </div>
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
            `${index === 0
              ? "M"
              : "L"
            } ${point.x * scale
            } ${point.y * scale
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
    // TICK MARK
    // ----------------------------------------------

    if (element.type === "tick") {
      return (
        <svg
          viewBox="0 0 40 40"
          className="h-full w-full"
          style={{
            opacity: element.style?.opacity ?? 1,
            overflow: "visible",
          }}
        >
          <path
            d="M 5 21 L 15 31 L 35 8"
            fill="none"
            stroke={element.style?.color ?? "#000000"}
            strokeWidth={element.style?.strokeWidth ?? 3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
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


  const renderHighlightPreview = () => {
    // Saved PDF-copy region — separate from region-select.
    if (
      activeTool === "pdf-region-copy" &&
      pdfCopyRegion &&
      pdfCopyRegion.pageNumber === currentPage
    ) {
      return (
        <div
          className="absolute z-50 border-2 border-purple-500 bg-purple-400/15"
          style={{
            left: pdfCopyRegion.x * scale,
            top: pdfCopyRegion.y * scale,
            width: pdfCopyRegion.width * scale,
            height: pdfCopyRegion.height * scale,
            boxSizing: "border-box",
            cursor: "move",
            pointerEvents: "auto",
          }}
          onPointerDown={(event) =>
            handlePdfRegionPointerDown(
              event,
              "move-pdf-copy-region"
            )
          }
        >
          {/* Remove selection */}
          <button
            type="button"
            title="Remove selection"
            className="absolute -right-3 -top-3 z-50 flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-sm font-bold text-white shadow hover:bg-red-700"
            onPointerDown={(event) => {
              event.preventDefault();
              event.stopPropagation();
            }}
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              removePdfCopyRegion();
            }}
          >
            ×
          </button>

          {/* Resize corners */}
          {[
            { position: "top-left", className: "-left-1.5 -top-1.5" },
            { position: "top-right", className: "-right-1.5 -top-1.5" },
            { position: "bottom-left", className: "-left-1.5 -bottom-1.5" },
            { position: "bottom-right", className: "-right-1.5 -bottom-1.5" },
          ].map((handle) => (
            <button
              key={handle.position}
              type="button"
              title={`Resize ${handle.position}`}
              className={`absolute ${handle.className} z-40 h-3 w-3 rounded-sm border border-purple-700 bg-white shadow`}
              style={{ cursor: `${handle.position}-resize` }}
              onPointerDown={(event) =>
                handlePdfRegionPointerDown(
                  event,
                  "resize-pdf-copy-region",
                  handle.position
                )
              }
            />
          ))}
        </div>
      );

    }

    // Preview while drawing a new PDF-copy region.
    if (
      activeTool === "pdf-region-copy" &&
      interaction?.type === "create-pdf-copy-region"
    ) {
      const x = Math.min(
        interaction.startX,
        interaction.currentX
      );

      const y = Math.min(
        interaction.startY,
        interaction.currentY
      );

      return (
        <div
          className="pointer-events-none absolute z-50 border-2 border-purple-500 bg-purple-400/15"
          style={{
            left: x * scale,
            top: y * scale,
            width:
              Math.abs(
                interaction.currentX - interaction.startX
              ) * scale,
            height:
              Math.abs(
                interaction.currentY - interaction.startY
              ) * scale,
            boxSizing: "border-box",
          }}
        />
      );
    }
    // Show the saved region after drawing has finished.
    if (
      activeTool === "region-select" &&
      regionSelection &&
      regionSelection.pageNumber === currentPage
    ) {
      return (
        <div
          className="pointer-events-none absolute z-50 border-2 border-blue-500 bg-blue-400/15"
          style={{
            left: regionSelection.x * scale,
            top: regionSelection.y * scale,
            width: regionSelection.width * scale,
            height: regionSelection.height * scale,
            boxSizing: "border-box",
          }}
        />
      );
    }

    // Show the region while the user is dragging.
    if (
      activeTool === "region-select" &&
      interaction?.type === "create-region"
    ) {
      const x = Math.min(
        interaction.startX,
        interaction.currentX
      );

      const y = Math.min(
        interaction.startY,
        interaction.currentY
      );

      return (
        <div
          className="pointer-events-none absolute z-50 border-2 border-blue-500 bg-blue-400/15"
          style={{
            left: x * scale,
            top: y * scale,
            width:
              Math.abs(interaction.currentX - interaction.startX) *
              scale,
            height:
              Math.abs(interaction.currentY - interaction.startY) *
              scale,
            boxSizing: "border-box",
          }}
        />
      );
    }

    // Keep your existing annotation and shape previews.
    if (
      !interaction ||
      (
        interaction.type !== "create-annotation" &&
        interaction.type !== "create-shape"
      )
    ) {
      return null;
    }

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

    if (interaction.type === "create-shape") {
      return (
        <div
          className="pointer-events-none absolute z-40"
          style={{
            left: x * scale,
            top: y * scale,
            width: Math.max(width, 5) * scale,
            height: Math.max(height, 4) * scale,
            opacity: 0.85,
          }}
        >
          <ShapeGraphic
            shape={SHAPE_TOOLS[interaction.annotationType]}
            style={{
              fill: "transparent",
              stroke: "#2563EB",
              strokeWidth: 2,
            }}
            flipX={interaction.currentX < interaction.startX}
            flipY={interaction.currentY < interaction.startY}
          />
        </div>
      );
    }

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

      className={`relative inline-block ${activeTool === "text"
          ? "cursor-text"
          : activeTool === "highlight" ||
            activeTool === "erase" ||
            activeTool === "region-select" ||
            activeTool === "pdf-region-copy" ||
            isShapeTool(activeTool)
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

      {elements.map((element) => {
        const isSelected =
          selectedElementId === element.id;

        const isForegroundElement = [
          "erase",
          "highlight",
          "text",
          "signature",
          "tick",
          "shape",
          "drawing",
          "underline",
          "strikethrough",
          "stamp",
          "link",
          "redact",
        ].includes(element.type);

        const isEditing =
          editingTextId === element.id;

        return (
          <div
            key={element.id}
            data-editor-element="true"
            className={`absolute ${isForegroundElement
                ? "z-40"
                : isSelected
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

              transform: `rotate(${element.rotation ||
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
              // Only stop the click when selecting an existing element.
              // For placement tools, let the click reach the canvas.
              if (activeTool === "select") {
                event.stopPropagation();
                selectElement(element);
              }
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