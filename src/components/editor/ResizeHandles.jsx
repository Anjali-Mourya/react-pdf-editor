function ResizeHandles({
  element,
  onResizeStart,
  onRotateStart,
}) {
  const handles = [
    {
      position: "top-left",
      className:
        "-left-1.5 -top-1.5 cursor-nwse-resize",
    },
    {
      position: "top",
      className:
        "left-1/2 -top-1.5 -translate-x-1/2 cursor-ns-resize",
    },
    {
      position: "top-right",
      className:
        "-right-1.5 -top-1.5 cursor-nesw-resize",
    },
    {
      position: "left",
      className:
        "-left-1.5 top-1/2 -translate-y-1/2 cursor-ew-resize",
    },
    {
      position: "right",
      className:
        "-right-1.5 top-1/2 -translate-y-1/2 cursor-ew-resize",
    },
    {
      position: "bottom-left",
      className:
        "-bottom-1.5 -left-1.5 cursor-nesw-resize",
    },
    {
      position: "bottom",
      className:
        "left-1/2 -bottom-1.5 -translate-x-1/2 cursor-ns-resize",
    },
    {
      position: "bottom-right",
      className:
        "-bottom-1.5 -right-1.5 cursor-nwse-resize",
    },
  ];

  return (
    <>
      {/* Rotation connector */}
      <div className="pointer-events-none absolute left-1/2 -top-8 h-8 w-px -translate-x-1/2 bg-blue-500" />

      {/* Rotation handle */}
      <button
        type="button"
        onPointerDown={(event) => {
          event.stopPropagation();
          onRotateStart?.(event);
        }}
        className="pointer-events-auto absolute left-1/2 -top-11 z-20 flex h-6 w-6 -translate-x-1/2 cursor-grab items-center justify-center rounded-full border border-blue-500 bg-white text-xs text-blue-600 shadow-sm active:cursor-grabbing"
        title="Rotate"
      >
        ↻
      </button>

      {/* Resize handles */}
      {handles.map((handle) => (
        <button
          key={handle.position}
          type="button"
          onPointerDown={(event) => {
            event.stopPropagation();

            onResizeStart?.(
              event,
              handle.position,
            );
          }}
          className={`pointer-events-auto absolute z-20 h-3 w-3 rounded-sm border border-blue-600 bg-white ${handle.className}`}
          aria-label={`Resize ${handle.position}`}
        />
      ))}
    </>
  );
}

export default ResizeHandles;