import { useState } from "react";
import TextTool from "../tools/TextTool";

const tools = [
  { id: "select", label: "Select", icon: "↖" },
  { id: "pdf-region-copy", label: "Copy PDF Region", icon: "▣" },
  { id: "text", label: "Text", icon: "T" },
  { id: "highlight", label: "Highlight", icon: "H" },
  { id: "erase", label: "Eraser", icon: "▱" },
  { id: "image", label: "Image", icon: "▧" },
  { id: "tick", label: "Tick mark", icon: "✓" },
  { id: "signature", label: "Signature", icon: "✍" },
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
}) {
  const [shapesOpen, setShapesOpen] = useState(false);

  const isShapeTool = activeTool?.startsWith("shape-");

  return (
    <aside className="w-52 shrink-0 overflow-y-auto border-l border-gray-200 bg-white">
      <div className="border-b border-gray-200 px-4 py-4">
        <h2 className="text-sm font-semibold text-gray-900">
          Tools
        </h2>
      </div>

      <div className="p-3">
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
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-gray-100 font-medium">
                  {tool.icon}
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
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm transition ${isShapeTool
                ? "bg-blue-50 text-blue-700"
                : "text-gray-700 hover:bg-gray-100"
              }`}
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-gray-100 text-lg">
              ◇
            </span>

            <span className="flex-1">Shapes</span>

            <span className="text-xs">
              {shapesOpen ? "▾" : "▸"}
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