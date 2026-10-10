function TextTool({ onActivate, active }) {
  return (
    <button
      type="button"
      onClick={onActivate}
      className={`mb-1 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm transition ${
        active
          ? "bg-blue-50 text-blue-700"
          : "text-gray-700 hover:bg-gray-100"
      }`}
    >
      <span
        className={`flex h-8 w-8 items-center justify-center rounded-md font-semibold ${
          active
            ? "bg-blue-100 text-blue-700"
            : "bg-gray-100 text-gray-700"
        }`}
      >
        T
      </span>

      <span>Text</span>
    </button>
  );
}

export default TextTool;