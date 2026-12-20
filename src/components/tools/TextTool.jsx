import { Type } from "lucide-react";

function TextTool({ onActivate, active }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onActivate}
      className={`mb-1 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm transition ${
        active
          ? "bg-blue-50 text-blue-700"
          : "text-gray-700 hover:bg-gray-100"
      }`}
    >
      <span className="app-tool-icon flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-gray-100 font-semibold">
        <Type className="h-4 w-4" aria-hidden="true" />
      </span>

      <span>Text</span>
    </button>
  );
}

export default TextTool;