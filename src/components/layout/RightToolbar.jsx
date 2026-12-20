import { useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronRight,
  Crop,
  Eraser,
  Highlighter,
  Image as ImageIcon,
  MousePointer2,
  PenLine,
  Shapes,
} from "lucide-react";
import TextTool from "../tools/TextTool";

const tools = [
  { id: "select", label: "Select", Icon: MousePointer2 },
  { id: "pdf-region-copy", label: "Copy PDF Region", Icon: Crop },
  { id: "text", label: "Text", Icon: null },
  { id: "highlight", label: "Highlight", Icon: Highlighter },
  { id: "erase", label: "Eraser", Icon: Eraser },
  { id: "image", label: "Image", Icon: ImageIcon },
  { id: "tick", label: "Tick mark", Icon: Check },
  { id: "signature", label: "Signature", Icon: PenLine },
];

const shapeGroups = [
  {
    label: "Basic shapes",
    items: [
      { id: "shape-rectangle", label: "Rectangle", icon: "□" },
      { id: "shape-rounded-rectangle", label: "Rounded rectangle", icon: "▢" },
      { id: "shape-circle", label: "Circle", icon: "○" },
      { id: "shape-ellipse", label: "Ellipse", icon: "⬭" },
      { id: "shape-triangle", label: "Triangle", icon: "△" },
      { id: "shape-diamond", label: "Diamond", icon: "◇" },
      { id: "shape-star", label: "Star", icon: "☆" },
      { id: "shape-polygon", label: "Polygon", icon: "⬡" },
    ],
  },
  {
    label: "Lines & arrows",
    items: [
      { id: "shape-line", label: "Straight line", icon: "╱" },
      { id: "shape-arrow", label: "Arrow", icon: "→" },
      { id: "shape-double-arrow", label: "Double arrow", icon: "↔" },
      { id: "shape-dashed-line", label: "Dashed line", icon: "╌" },
      { id: "shape-dotted-line", label: "Dotted line", icon: "┄" },
    ],
  },
];

function RightToolbar({
  activeTool,
  onToolChange,
  onImageClick,
  onSignatureClick,
  eraserColor = "#FFFFFF",
  onEraserColorChange,
  className = "",
}) {
  const [shapesOpen, setShapesOpen] = useState(false);

  const isShapeTool = activeTool?.startsWith("shape-");

  return (
    <aside className={`app-panel w-52 shrink-0 overflow-y-auto border-l border-gray-200 bg-white ${className}`}>
      <div className="app-panel-heading border-b border-gray-200 px-4 py-4">
      </div>

      <div className="app-tools-list p-3">
         <h2 className="text-sm mb-2 font-semibold text-gray-900">
          Tools
        </h2>
        {tools.map((tool) => {
          if (tool.id === "text") {
            return (
              <TextTool
                key={tool.id}
                active={activeTool === "text"}
                onActivate={() => onToolChange("text")}
              />
            );
          }

          return (
            <div key={tool.id}>
              <button
                type="button"
                aria-pressed={activeTool === tool.id || (tool.id === "signature" && activeTool === "signature-place")}
                onClick={() => {
                  if (tool.id === "image" && onImageClick) {
                    onImageClick();
                    return;
                  }

                  if (tool.id === "signature" && onSignatureClick) {
                    onSignatureClick();
                    return;
                  }

                  onToolChange(tool.id);
                }}
                className={`mb-1 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm transition ${(
                    activeTool === tool.id ||
                    (
                      tool.id === "signature" &&
                      activeTool === "signature-place"
                    )
                  )
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-700 hover:bg-gray-100"
                  }`}
              >
                <span className="app-tool-icon flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-gray-100 font-medium">
                  {tool.Icon && <tool.Icon className="h-4 w-4" aria-hidden="true" />}
                </span>
                {tool.label}
              </button>

              {tool.id === "erase" && activeTool === "erase" && (
                <div className="mb-3 ml-2 rounded-xl border border-gray-200 bg-gray-50 p-3">
                  <label
                    htmlFor="eraser-color"
                    className="mb-3 block text-xs font-semibold text-gray-700"
                  >
                    Eraser color
                  </label>

                  <div className="flex items-center gap-2">
                    <input
                      id="eraser-color"
                      type="color"
                      value={eraserColor}
                      onChange={(event) =>
                        onEraserColorChange?.(event.target.value)
                      }
                      className="h-9 w-10 cursor-pointer rounded-md border border-gray-200 bg-white p-1"
                      aria-label="Choose eraser color"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-gray-500">
                        Selected color
                      </p>
                      <p className="text-xs font-medium uppercase text-gray-800">
                        {eraserColor}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {/* Shapes menu */}
        <div className="mt-1 border-t border-gray-200 pt-2">
          <button
            type="button"
            onClick={() => setShapesOpen((open) => !open)}
            aria-expanded={shapesOpen}
            className={`app-shapes-toggle flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm transition ${isShapeTool
                ? "bg-blue-50 text-blue-700"
                : "text-gray-700 hover:bg-gray-100"
              }`}
          >
            <span className="app-tool-icon flex h-8 w-8 items-center justify-center rounded-md bg-gray-100 text-lg">
              <Shapes className="h-4 w-4" aria-hidden="true" />
            </span>

            <span className="flex-1">Shapes</span>

            <span className="text-xs">
              {shapesOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </span>
          </button>

          {shapesOpen && (
            <div className="ml-2 mt-1 space-y-3 pb-2">
              {shapeGroups.map((group) => (
                <div key={group.label}>
                  <p className="px-2 py-2 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                    {group.label}
                  </p>

                  <div className="grid grid-cols-2 gap-1">
                    {group.items.map((shape) => (
                      <button
                        key={shape.id}
                        type="button"
                        title={shape.label}
                        aria-label={shape.label}
                        onClick={() => onToolChange(shape.id)}
                        className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-lg border px-1 py-2 transition ${activeTool === shape.id
                            ? "border-blue-300 bg-blue-50 text-blue-700"
                            : "border-transparent text-gray-700 hover:border-gray-200 hover:bg-gray-50"
                          }`}
                      >
                        <span className="text-xl leading-6">
                          {shape.icon}
                        </span>
                        <span className="text-[10px] leading-3">
                          {shape.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

export default RightToolbar;