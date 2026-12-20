function BottomToolbar({
  currentPage,
  totalPages,
  scale,
  onZoomOut,
  onZoomIn,
}) {
  return (
    <footer className="editor-footer flex shrink-0 items-center justify-between border-t border-gray-200 px-4">
      <div className="text-xs text-gray-500">
        Page {currentPage} of {totalPages || 0}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onZoomOut}
          className="flex h-8 w-8 items-center justify-center rounded-md border border-gray-200 hover:bg-gray-50"
        >
          −
        </button>

        <span className="w-14 text-center text-xs text-gray-600">
          {Math.round(scale * 100)}%
        </span>

        <button
          type="button"
          onClick={onZoomIn}
          className="flex h-8 w-8 items-center justify-center rounded-md border border-gray-200 hover:bg-gray-50"
        >
          +
        </button>
      </div>
    </footer>
  );
}

export default BottomToolbar;