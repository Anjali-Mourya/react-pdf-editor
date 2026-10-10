import { useEffect, useRef } from "react";

function PdfPage({
  page,
  scale = 1.2,
}) {
  const canvasRef = useRef(null);
  const renderTaskRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    const renderPage = async () => {
      if (
        !page ||
        !canvasRef.current
      ) {
        return;
      }

      /*
       * Cancel any previous render operation.
       *
       * PDF.js does not allow multiple render
       * operations on the same canvas at once.
       */
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();

          await renderTaskRef.current
            .promise;
        } catch (error) {
          /*
           * Rendering cancellation is expected.
           */
        }

        renderTaskRef.current = null;
      }

      const viewport =
        page.getViewport({
          scale,
        });

      const canvas =
        canvasRef.current;

      const context =
        canvas.getContext("2d");

      if (
        !context ||
        cancelled
      ) {
        return;
      }

      /*
       * Set the actual canvas dimensions
       * to match the PDF viewport.
       */
      canvas.width = Math.ceil(
        viewport.width,
      );

      canvas.height = Math.ceil(
        viewport.height,
      );

      context.clearRect(
        0,
        0,
        canvas.width,
        canvas.height,
      );

      /*
       * Render the PDF page.
       */
      const renderTask =
        page.render({
          canvasContext: context,
          viewport,
        });

      renderTaskRef.current =
        renderTask;

      try {
        await renderTask.promise;
      } catch (error) {
        /*
         * PDF.js throws this error when
         * the render is intentionally cancelled.
         */
        if (
          error?.name !==
            "RenderingCancelledException" &&
          !cancelled
        ) {
          console.error(
            "PDF page render error:",
            error,
          );
        }
      } finally {
        if (
          renderTaskRef.current ===
          renderTask
        ) {
          renderTaskRef.current =
            null;
        }
      }
    };

    renderPage();

    return () => {
      cancelled = true;

      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
        renderTaskRef.current = null;
      }
    };
  }, [page, scale]);

  return (
    <canvas
      ref={canvasRef}
      className="block max-w-full shadow-lg"
    />
  );
}

export default PdfPage;