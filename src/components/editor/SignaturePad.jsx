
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
   context.strokeStyle = "#0000FF";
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
  };

  const getSignatureData = () => {
    if (!hasDrawingRef.current) {
      alert("Please draw your signature first.");
      return null;
    }

    return canvasRef.current.toDataURL("image/png");
  };

  const useSignature = () => {
    const dataUrl = getSignatureData();

    if (!dataUrl) return;

    onSave(dataUrl);
  };

  const saveForReuse = () => {
    const name = signatureName.trim();

    if (!name) {
      alert("Please enter a name for this signature.");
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
          Draw your signature
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Use your mouse, trackpad, or finger in the box below.
        </p>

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

        {onSaveForReuse && (
          <div className="mt-4">
            <label
              htmlFor="signature-name"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Signature name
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
