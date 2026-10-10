function TextProperties({
  element,
  onUpdate,
}) {
  if (!element) {
    return (
      <div className="p-4">
        <p className="text-sm text-gray-400">
          Select a text element to edit
          its properties.
        </p>
      </div>
    );
  }

  const updateStyle = (updates) => {
    onUpdate({
      style: {
        ...element.style,
        ...updates,
      },
    });
  };

  const updateNumber = (
    property,
    value,
  ) => {
    const number =
      Number(value);

    if (Number.isNaN(number)) {
      return;
    }

    onUpdate({
      [property]: number,
    });
  };

  return (
    <div className="space-y-5 p-4">
      {/* ------------------------------------------ */}
      {/* TITLE */}
      {/* ------------------------------------------ */}

      <div>
        <h3 className="text-sm font-semibold text-gray-900">
          Text Properties
        </h3>

        <p className="mt-1 text-xs text-gray-500">
          Customize the selected text.
        </p>
      </div>

      {/* ------------------------------------------ */}
      {/* FONT */}
      {/* ------------------------------------------ */}

      <div>
        <label className="mb-2 block text-xs font-medium text-gray-700">
          Font
        </label>

        <select
          value={
            element.style.fontFamily
          }
          onChange={(event) =>
            updateStyle({
              fontFamily:
                event.target.value,
            })
          }
          className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
        >
          <option value="Arial">
            Arial
          </option>

          <option value="Helvetica">
            Helvetica
          </option>

          <option value="Times New Roman">
            Times New Roman
          </option>

          <option value="Georgia">
            Georgia
          </option>

          <option value="Courier New">
            Courier New
          </option>

          <option value="Verdana">
            Verdana
          </option>
        </select>
      </div>

      {/* ------------------------------------------ */}
      {/* FONT SIZE */}
      {/* ------------------------------------------ */}

      <div>
        <label className="mb-2 block text-xs font-medium text-gray-700">
          Font Size
        </label>

        <input
          type="number"
          min="6"
          max="200"
          value={
            element.style.fontSize
          }
          onChange={(event) =>
            updateStyle({
              fontSize:
                Number(
                  event.target.value,
                ),
            })
          }
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
        />
      </div>

      {/* ------------------------------------------ */}
      {/* FORMATTING */}
      {/* ------------------------------------------ */}

      <div>
        <label className="mb-2 block text-xs font-medium text-gray-700">
          Formatting
        </label>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() =>
              updateStyle({
                fontWeight:
                  element.style
                    .fontWeight ===
                  "700"
                    ? "400"
                    : "700",
              })
            }
            className={`flex h-9 w-9 items-center justify-center rounded-md border text-sm font-bold ${
              element.style
                .fontWeight === "700"
                ? "border-blue-500 bg-blue-50 text-blue-700"
                : "border-gray-300 text-gray-700 hover:bg-gray-50"
            }`}
          >
            B
          </button>

          <button
            type="button"
            onClick={() =>
              updateStyle({
                fontStyle:
                  element.style
                    .fontStyle ===
                  "italic"
                    ? "normal"
                    : "italic",
              })
            }
            className={`flex h-9 w-9 items-center justify-center rounded-md border text-sm italic ${
              element.style
                .fontStyle ===
              "italic"
                ? "border-blue-500 bg-blue-50 text-blue-700"
                : "border-gray-300 text-gray-700 hover:bg-gray-50"
            }`}
          >
            I
          </button>

          <button
            type="button"
            onClick={() =>
              updateStyle({
                textDecoration:
                  element.style
                    .textDecoration ===
                  "underline"
                    ? "none"
                    : "underline",
              })
            }
            className={`flex h-9 w-9 items-center justify-center rounded-md border text-sm underline ${
              element.style
                .textDecoration ===
              "underline"
                ? "border-blue-500 bg-blue-50 text-blue-700"
                : "border-gray-300 text-gray-700 hover:bg-gray-50"
            }`}
          >
            U
          </button>
        </div>
      </div>

      {/* ------------------------------------------ */}
      {/* TEXT COLOR */}
      {/* ------------------------------------------ */}

      <div className="border-t border-gray-200 pt-4">
        <label className="mb-2 block text-xs font-medium text-gray-600">
          Text Color
        </label>

        <div className="flex items-center gap-2">
          <input
            type="color"
            value={
              element.style.color
            }
            onChange={(event) =>
              updateStyle({
                color:
                  event.target.value,
              })
            }
            className="h-9 w-12 cursor-pointer rounded border border-gray-300"
          />

          <span className="text-xs text-gray-500">
            {element.style.color}
          </span>
        </div>
      </div>

      {/* ------------------------------------------ */}
      {/* BACKGROUND */}
      {/* ------------------------------------------ */}

      <div className="border-t border-gray-200 pt-4">
        <label className="mb-2 block text-xs font-medium text-gray-600">
          Background Color
        </label>

        <div className="flex items-center gap-2">
          <input
            type="color"
            value={
              element.style
                .backgroundColor ===
              "transparent"
                ? "#ffffff"
                : element.style
                    .backgroundColor
            }
            onChange={(event) =>
              updateStyle({
                backgroundColor:
                  event.target.value,
              })
            }
            className="h-9 w-12 cursor-pointer rounded border border-gray-300"
          />

          <button
            type="button"
            onClick={() =>
              updateStyle({
                backgroundColor:
                  "transparent",
              })
            }
            className="rounded border border-gray-300 px-2 py-1 text-xs hover:bg-gray-50"
          >
            Transparent
          </button>
        </div>
      </div>

      {/* ------------------------------------------ */}
      {/* ALIGNMENT */}
      {/* ------------------------------------------ */}

      <div>
        <label className="mb-2 block text-xs font-medium text-gray-700">
          Alignment
        </label>

        <div className="flex gap-2">
          {[
            ["left", "L"],
            ["center", "C"],
            ["right", "R"],
          ].map(
            ([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() =>
                  updateStyle({
                    textAlign: value,
                  })
                }
                className={`h-9 flex-1 rounded-md border text-sm ${
                  element.style
                    .textAlign ===
                  value
                    ? "border-blue-500 bg-blue-50 text-blue-700"
                    : "border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}
              >
                {label}
              </button>
            ),
          )}
        </div>
      </div>

      {/* ------------------------------------------ */}
      {/* POSITION */}
      {/* ------------------------------------------ */}

      <div className="border-t border-gray-200 pt-4">
        <h4 className="mb-3 text-xs font-semibold text-gray-700">
          Position
        </h4>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs text-gray-500">
              X
            </label>

            <input
              type="number"
              value={Math.round(
                element.x,
              )}
              onChange={(event) =>
                updateNumber(
                  "x",
                  event.target.value,
                )
              }
              className="w-full rounded-md border border-gray-300 px-2 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-gray-500">
              Y
            </label>

            <input
              type="number"
              value={Math.round(
                element.y,
              )}
              onChange={(event) =>
                updateNumber(
                  "y",
                  event.target.value,
                )
              }
              className="w-full rounded-md border border-gray-300 px-2 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* ------------------------------------------ */}
      {/* SIZE */}
      {/* ------------------------------------------ */}

      <div>
        <h4 className="mb-3 text-xs font-semibold text-gray-700">
          Size
        </h4>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs text-gray-500">
              Width
            </label>

            <input
              type="number"
              min="30"
              value={Math.round(
                element.width,
              )}
              onChange={(event) =>
                updateNumber(
                  "width",
                  event.target.value,
                )
              }
              className="w-full rounded-md border border-gray-300 px-2 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-gray-500">
              Height
            </label>

            <input
              type="number"
              min="30"
              value={Math.round(
                element.height,
              )}
              onChange={(event) =>
                updateNumber(
                  "height",
                  event.target.value,
                )
              }
              className="w-full rounded-md border border-gray-300 px-2 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* ------------------------------------------ */}
      {/* ROTATION */}
      {/* ------------------------------------------ */}

      <div>
        <h4 className="mb-3 text-xs font-semibold text-gray-700">
          Rotation
        </h4>

        <div className="flex items-center gap-2">
          <input
            type="number"
            value={Math.round(
              element.rotation || 0,
            )}
            onChange={(event) =>
              updateNumber(
                "rotation",
                event.target.value,
              )
            }
            className="w-full rounded-md border border-gray-300 px-2 py-2 text-sm outline-none focus:border-blue-500"
          />

          <span className="text-xs text-gray-500">
            °
          </span>
        </div>

        <div className="mt-2 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() =>
              onUpdate({
                rotation:
                  (element.rotation ||
                    0) - 90,
              })
            }
            className="rounded-md border border-gray-300 px-2 py-2 text-xs hover:bg-gray-50"
          >
            ↶ 90°
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdate({
                rotation:
                  (element.rotation ||
                    0) + 90,
              })
            }
            className="rounded-md border border-gray-300 px-2 py-2 text-xs hover:bg-gray-50"
          >
            ↷ 90°
          </button>
        </div>
      </div>
    </div>
  );
}

export default TextProperties;