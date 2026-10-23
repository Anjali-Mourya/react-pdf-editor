
import { useEffect, useRef } from "react";

function PageThumbnail({
  pdf,
  pageNumber,
  displayPageNumber,
  rotation = 0,
  selected,
  onClick,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    let renderTask;

    async function renderThumbnail() {
      try {
        const page = await pdf.getPage(pageNumber);

        if (cancelled || !canvasRef.current) return;

        const canvas = canvasRef.current;
        const context = canvas.getContext("2d");
        if (!context) return;

        const finalRotation =
          ((page.rotate + rotation) % 360 + 360) % 360;

        const viewport = page.getViewport({
          scale: 0.18,
          rotation: finalRotation,
        });

        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);

        renderTask = page.render({
          canvasContext: context,
          viewport,
        });

        await renderTask.promise;
      } catch (error) {
        if (!cancelled) {
          console.error("Could not render page thumbnail:", error);
        }
      }
    }

    renderThumbnail();

    return () => {
      cancelled = true;

      if (renderTask) {
        try {
          renderTask.cancel();
        } catch {
          // Rendering may already have finished.
        }
      }
    };
  }, [pdf, pageNumber, rotation]);

  return (
    <button
      type="button"
      onClick={() => onClick?.(pageNumber)}
      className={`mb-3 w-full rounded-lg border p-2 transition ${
        selected
          ? "border-blue-500 bg-blue-50"
          : "border-gray-200 bg-white hover:border-gray-300"
      }`}
    >
      <canvas ref={canvasRef} className="mx-auto max-w-full" />

      <span className="mt-2 block text-xs text-gray-500">
        Page {displayPageNumber ?? pageNumber}
      </span>
    </button>
  );
}

export default PageThumbnail;
