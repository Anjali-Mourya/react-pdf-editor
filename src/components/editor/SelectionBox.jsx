import ResizeHandles from "./ResizeHandles";

function SelectionBox({
  isEditing,
  onDelete,
  onResizeStart,
  onRotateStart,
  onEdit,
}) {
  return (
    <div className="pointer-events-none absolute inset-0 z-50 border-2 border-blue-500">
      {/* Edit */}

      {isEditing ? (
        <button
          type="button"
          className="pointer-events-auto absolute -right-2 -top-10 z-50 rounded-md bg-green-600 px-3 py-1 text-xs font-medium text-white shadow hover:bg-green-700"
          onPointerDown={(event) => {
            event.stopPropagation();
          }}
          onClick={(event) => {
            event.stopPropagation();
          }}
        >
          Editing
        </button>
      ) : (
        <button
          type="button"
          className="pointer-events-auto absolute -right-2 -top-10 z-50 rounded-md bg-blue-600 px-3 py-1 text-xs font-medium text-white shadow hover:bg-blue-700"
          onPointerDown={(event) => {
            event.stopPropagation();
          }}
          onClick={(event) => {
            event.stopPropagation();
            onEdit();
          }}
        >
          Edit
        </button>
      )}

      {/* Delete */}

      <button
        type="button"
        className="pointer-events-auto absolute -right-3 -top-3 z-50 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-xs text-white shadow hover:bg-red-600"
        onPointerDown={(event) => {
          event.stopPropagation();
        }}
        onClick={(event) => {
          event.stopPropagation();
          onDelete();
        }}
      >
        ×
      </button>

      {/* Resize + Rotate */}

      <ResizeHandles
        onResizeStart={onResizeStart}
        onRotateStart={onRotateStart}
      />
    </div>
  );
}

export default SelectionBox;