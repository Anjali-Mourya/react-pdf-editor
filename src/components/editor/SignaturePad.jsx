
import { useRef, useState } from "react";

function SignaturePad({
  onSave,
  onCancel,
  onSaveForReuse,
}) {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const hasDrawingRef = useRef(false);

  const [signatureName, setSignatureName] = useState("");
  const [mode, setMode] = useState("draw");
  const [typedSignature, setTypedSignature] = useState("");
  const [signatureFont, setSignatureFont] = useState(
    '"Brush Script MT", "Segoe Script", cursive'
  );
  const [signatureColor, setSignatureColor] = useState("#0000FF");

  const getPosition = (event) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();

    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  };

  const startDrawing = (event) => {
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    const { x, y } = getPosition(event);

    drawingRef.current = true;
    hasDrawingRef.current = true;

    canvas.setPointerCapture(event.pointerId);

    context.beginPath();
    context.moveTo(x, y);
    context.strokeStyle = signatureColor;
    context.lineWidth = 3;
    context.lineCap = "round";
    context.lineJoin = "round";
  };

  const draw = (event) => {
    if (!drawingRef.current) return;

    const context = canvasRef.current.getContext("2d");
    const { x, y } = getPosition(event);

    context.lineTo(x, y);
    context.stroke();
  };

  const stopDrawing = () => {
    drawingRef.current = false;
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;

    canvas.getContext("2d").clearRect(
      0,
      0,
      canvas.width,
      canvas.height
    );

    hasDrawingRef.current = false;
    setTypedSignature("");
  };

  const getSignatureData = () => {
    if (mode === "draw") {
      if (!hasDrawingRef.current) {
        alert("Please draw your signature first.");
        return null;
      }

      return canvasRef.current.toDataURL("image/png");
    }

    const name = typedSignature.trim();

    if (!name) {
      alert("Please type your signature first.");
      return null;
    }

    // Render the typed signature into a transparent PNG.
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 300;

    const context = canvas.getContext("2d");

    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = signatureColor;
    context.textAlign = "center";
    context.textBaseline = "middle";

    const fontFamily = signatureFont;
    let fontSize = 150;

    context.font = `italic ${fontSize}px ${fontFamily}`;

    while (
      context.measureText(name).width > canvas.width - 60 &&
      fontSize > 24
    ) {
      fontSize -= 4;
      context.font = `italic ${fontSize}px ${fontFamily}`;
    }

    context.fillText(name, canvas.width / 2, canvas.height / 2);

    return canvas.toDataURL("image/png");
  };

  const useSignature = () => {
    const dataUrl = getSignatureData();
    if (!dataUrl) return;

    onSave(dataUrl);
  };

  const saveForReuse = () => {
    const name = signatureName.trim();

    if (!name) {
      alert("Please enter a name for this saved signature.");
      return;
    }

    const dataUrl = getSignatureData();
    if (!dataUrl) return;

    onSaveForReuse({
      name,
      dataUrl,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-2xl rounded-xl bg-white p-5 shadow-xl">
        <h2 className="text-lg font-semibold text-gray-800">
          Create your signature
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Draw your signature or type your name to create one.
        </p>

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => setMode("draw")}
            className={`rounded-md px-4 py-2 text-sm ${
              mode === "draw"
                ? "bg-blue-600 text-white"
                : "border border-gray-300 text-gray-700"
            }`}
          >
            Draw Signature
          </button>

          <button
            type="button"
            onClick={() => setMode("type")}
            className={`rounded-md px-4 py-2 text-sm ${
              mode === "type"
                ? "bg-blue-600 text-white"
                : "border border-gray-300 text-gray-700"
            }`}
          >
            Type Signature
          </button>
        </div>

        {mode === "draw" ? (
          <canvas
            ref={canvasRef}
            width={700}
            height={240}
            className="mt-4 w-full touch-none rounded-lg border border-gray-300 bg-white"
            style={{ height: 220 }}
            onPointerDown={startDrawing}
            onPointerMove={draw}
            onPointerUp={stopDrawing}
            onPointerCancel={stopDrawing}
            onLostPointerCapture={stopDrawing}
          />
        ) : (
          <div className="mt-4 rounded-lg border border-gray-300 p-4">
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Type your name
            </label>

            <input
              type="text"
              value={typedSignature}
              onChange={(event) =>
                setTypedSignature(event.target.value)
              }
              placeholder="Type your signature here"
              maxLength={100}
              className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
            />

            <label className="mb-1 mt-4 block text-sm font-medium text-gray-700">
              Signature style
            </label>

            <select
              value={signatureFont}
              onChange={(event) =>
                setSignatureFont(event.target.value)
              }
              className="w-full rounded-md border border-gray-300 px-3 py-2"
            >
              <option value='"Brush Script MT", "Segoe Script", cursive'>
                Cursive
              </option>
              <option value='"Segoe Script", cursive'>
                Handwritten
              </option>
              <option value='"Georgia", serif'>
                Classic
              </option>
              <option value='"Arial", sans-serif'>
                Simple
              </option>
            </select>

            <label className="mb-1 mt-4 block text-sm font-medium text-gray-700">
              Signature color
            </label>

            <input
              type="color"
              value={signatureColor}
              onChange={(event) =>
                setSignatureColor(event.target.value)
              }
              className="h-10 w-16 cursor-pointer"
            />

            <div className="mt-4 flex min-h-24 items-center justify-center overflow-hidden rounded border border-dashed border-gray-300 bg-white">
              <span
                className="max-w-full wrap-break-word text-center text-4xl italic"
                style={{
                  fontFamily: signatureFont,
                  color: signatureColor,
                }}
              >
                {typedSignature || "Your signature preview"}
              </span>
            </div>
          </div>
        )}

        {onSaveForReuse && (
          <div className="mt-4">
            <label
              htmlFor="signature-name"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Saved signature name
            </label>

            <input
              id="signature-name"
              type="text"
              value={signatureName}
              onChange={(event) =>
                setSignatureName(event.target.value)
              }
              placeholder="e.g. My Main Signature"
              maxLength={80}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>
        )}

        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={clearSignature}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm"
          >
            Clear
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm"
          >
            Cancel
          </button>

          {onSaveForReuse && (
            <button
              type="button"
              onClick={saveForReuse}
              className="rounded-md border border-blue-600 px-4 py-2 text-sm text-blue-600 hover:bg-blue-50"
            >
              Save for Reuse
            </button>
          )}

          <button
            type="button"
            onClick={useSignature}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
          >
            Use Signature
          </button>
        </div>
      </div>
    </div>
  );
}

export default SignaturePad;
