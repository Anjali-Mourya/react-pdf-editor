
import TextProperties from "./TextProperties";


function ImageProperties({ element, onUpdate }) {
  const updateNumber = (key, value, min, max = Infinity) => {
    if (value === "") return;

    const number = Number(value);
    if (!Number.isFinite(number)) return;

    onUpdate({
      [key]: Math.min(max, Math.max(min, number)),
    });
  };

  const crop = {
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    ...(element.crop ?? {}),
  };

  const updateCrop = (side, value) => {
    const number = Number(value);
    if (!Number.isFinite(number)) return;

    const nextCrop = {
      ...crop,
      [side]: Math.min(95, Math.max(0, number)),
    };

    // Keep some image visible.
    if (nextCrop.left + nextCrop.right >= 100) return;
    if (nextCrop.top + nextCrop.bottom >= 100) return;

    onUpdate({ crop: nextCrop });
  };

  const fields = [
    { label: "Width", key: "width", min: 1, max: 10000, value: element.width },
    { label: "Height", key: "height", min: 1, max: 10000, value: element.height },
    { label: "Rotation", key: "rotation", min: -360, max: 360, value: element.rotation ?? 0 },
    { label: "Opacity", key: "opacity", min: 0, max: 1, value: element.opacity ?? 1, step: 0.1 },
  ];

  return (
    <div className="space-y-5 p-4">
      <h3 className="text-sm font-semibold text-gray-900">
        Image Properties
      </h3>

      {fields.map((field) => (
        <div key={field.key}>
          <label
            htmlFor={`image-${field.key}`}
            className="mb-1.5 block text-xs font-medium text-gray-600"
          >
            {field.label}
            {field.key === "opacity" ? " (0–1)" : ""}
            {field.key === "rotation" ? " (degrees)" : ""}
          </label>

          <input
            id={`image-${field.key}`}
            type="number"
            min={field.min}
            max={field.max}
            step={field.step ?? 1}
            value={field.value}
            onChange={(event) =>
              updateNumber(
                field.key,
                event.target.value,
                field.min,
                field.max
              )
            }
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          />
        </div>
      ))}

      <div>
        <div className="mb-2 flex items-center justify-between">
          <label
            htmlFor="image-opacity-slider"
            className="text-xs font-medium text-gray-600"
          >
            Transparency
          </label>
          <span className="text-xs text-gray-500">
            {Math.round((element.opacity ?? 1) * 100)}%
          </span>
        </div>

        <input
          id="image-opacity-slider"
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={element.opacity ?? 1}
          onChange={(event) =>
            updateNumber("opacity", event.target.value, 0, 1)
          }
          className="w-full accent-blue-600"
        />
      </div>

      <div className="border-t border-gray-200 pt-4">
        <h3 className="mb-1 text-sm font-semibold text-gray-900">
          Crop Image
        </h3>
        <p className="mb-3 text-xs text-gray-500">
          Enter the percentage to hide from each edge.
        </p>

        {["top", "right", "bottom", "left"].map((side) => (
          <div key={side} className="mb-3">
            <div className="mb-1 flex items-center justify-between">
              <label
                htmlFor={`crop-${side}`}
                className="text-xs font-medium capitalize text-gray-600"
              >
                {side}
              </label>
              <span className="text-xs text-gray-500">
                {crop[side]}%
              </span>
            </div>

            <input
              id={`crop-${side}`}
              type="range"
              min="0"
              max="95"
              step="1"
              value={crop[side]}
              onChange={(event) =>
                updateCrop(side, event.target.value)
              }
              className="w-full accent-blue-600"
            />
          </div>
        ))}

        <button
          type="button"
          onClick={() =>
            onUpdate({
              crop: { top: 0, right: 0, bottom: 0, left: 0 },
            })
          }
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
        >
          Reset Crop
        </button>
      </div>

      <p className="text-xs text-gray-400">
        Changes apply to the selected image.
      </p>
    </div>
  );
}

function PropertiesPanel({ selectedElement, onUpdateElement }) {
  const handleUpdate = (updates) => {
    onUpdateElement(selectedElement.id, updates);
  };

  return (
    <aside className="flex w-64 shrink-0 flex-col overflow-y-auto border-l border-gray-200 bg-white">
      <div className="shrink-0 border-b border-gray-200 px-4 py-4">
        <h2 className="text-sm font-semibold text-gray-900">
          Properties
        </h2>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {selectedElement ? (
          <>
            {selectedElement.type === "text" && (
              <TextProperties
                element={selectedElement}
                onUpdate={handleUpdate}
              />
            )}

            {selectedElement.type === "image" && (
              <ImageProperties
                element={selectedElement}
                onUpdate={handleUpdate}
              />
            )}

            {selectedElement.type === "shape" && (
              <div className="p-4">
                <h3 className="text-sm font-semibold text-gray-900">
                  Shape Properties
                </h3>
                <p className="mt-2 text-xs text-gray-500">
                  Shape editing properties will be added here.
                </p>
              </div>
            )}


            {selectedElement.type === "erase" && (
  <div className="space-y-3 p-4">
    <h3 className="text-sm font-semibold text-gray-900">
      Eraser Properties
    </h3>

    <label
      htmlFor="eraser-element-color"
      className="block text-xs font-medium text-gray-600"
    >
      Fill color
    </label>

    <input
      id="eraser-element-color"
      type="color"
      value={
        selectedElement.style?.backgroundColor ||
        "#FFFFFF"
      }
      onChange={(event) =>
        handleUpdate({
          style: {
            ...selectedElement.style,
            backgroundColor: event.target.value,
            opacity: 1,
          },
        })
      }
      className="h-10 w-full cursor-pointer rounded border border-gray-300 p-1"
    />

    <p className="text-xs text-gray-500">
      Changes the fill color of the selected eraser rectangle.
    </p>
  </div>
)}
          </>
        ) : (
          <div className="p-4">
            <p className="text-sm text-gray-400">
              Select an element to view its properties.
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}

export default PropertiesPanel;