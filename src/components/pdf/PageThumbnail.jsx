import { useEffect, useRef } from "react";

function PageThumbnail({
  pdf,
  pageNumber,
  selected,
  onClick,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    const renderThumbnail = async () => {
      const page = await pdf.getPage(pageNumber);

      const scale = 0.18;

      const viewport = page.getViewport({
        scale,
      });

      const canvas = canvasRef.current;

      if (!canvas || cancelled) return;

      const context = canvas.getContext("2d");

      canvas.width = viewport.width;
      canvas.height = viewport.height;

      await page.render({
        canvasContext: context,
        viewport,
      }).promise;
    };

    renderThumbnail();

    return () => {
      cancelled = true;
    };
  }, [pdf, pageNumber]);

  return (
    <button
      type="button"
      onClick={() => onClick(pageNumber)}
      className={`mb-3 w-full rounded-lg border p-2 transition ${
        selected
          ? "border-blue-500 bg-blue-50"
          : "border-gray-200 bg-white hover:border-gray-300"
      }`}
    >
      <canvas
        ref={canvasRef}
        className="mx-auto max-w-full"
      />

      <span className="mt-2 block text-xs text-gray-500">
        Page {pageNumber}
      </span>
    </button>
  );
}

export default PageThumbnail;