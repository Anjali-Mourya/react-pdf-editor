import TextTool from "../tools/TextTool";

const tools = [
  { id: "select", label: "Select", icon: "↖" },
  { id: "text", label: "Text", icon: "T" },
  { id: "highlight", label: "Highlight", icon: "H" },
  { id: "draw", label: "Draw", icon: "✎" },
  { id: "image", label: "Image", icon: "▧" },
  { id: "signature", label: "Signature", icon: "✍" },
];

function RightToolbar({
  activeTool,
  onToolChange,
  onImageClick,
}) {
  return (
    <aside className="w-52 shrink-0 border-l border-gray-200 bg-white">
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
            <button
              key={tool.id}
              type="button"
              onClick={() => {
  if (tool.id === "image" && onImageClick) {
    onImageClick();
    return;
  }

  onToolChange(tool.id);
}}
              className={`mb-1 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm transition ${
                activeTool === tool.id
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-gray-100 font-medium">
                {tool.icon}
              </span>

              {tool.label}
            </button>
          );
        })}
      </div>
    </aside>
  );
}

export default RightToolbar;