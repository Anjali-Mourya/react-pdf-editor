import { useEffect, useRef, useState } from "react";
import PdfPage from "./PdfPage";
import PdfTextLayer from "./PdfTextLayer";


function PdfViewer({
  pdf,
  currentPage,
  scale,
  removedPdfTexts = [],
  editedTexts = [],
  selectedPdfText,
  onSelectText,
  onEditPdfText,
  onRemovePdfText,
 regionCaptureRef,
regionExtractRef,
regionBackgroundCaptureRef,

}) {
  const [page, setPage] = useState(null);

    
  // Render the original PDF page at high resolution
  useEffect(() => {
    if (!regionCaptureRef) return;

    const captureRegion = async ({
      x,
      y,
      width,
      height,
      pageNumber,
    }) => {
      if (!page) {
        throw new Error("The PDF page is not ready.");
      }

      if (pageNumber !== currentPage) {
        throw new Error(
          "The selected region is not on the current page."
        );
      }

      if (
        !Number.isFinite(x) ||
        !Number.isFinite(y) ||
        !Number.isFinite(width) ||
        !Number.isFinite(height) ||
        width <= 0 ||
        height <= 0
      ) {
        throw new Error("Please select a valid region.");
      }

      // Increase this value for sharper copied content.
      // 4 means four times the PDF's base render resolution.
      const captureScale = 4;

      const baseViewport = page.getViewport({
        scale: 1,
      });

      const captureViewport = page.getViewport({
        scale: captureScale,
      });

      // Use the actual viewport ratios instead of assuming
      // the zoom level and render scale are interchangeable.
      const ratioX =
        captureViewport.width / baseViewport.width;

      const ratioY =
        captureViewport.height / baseViewport.height;

      const sourceCanvas = document.createElement("canvas");

      sourceCanvas.width = Math.ceil(captureViewport.width);
      sourceCanvas.height = Math.ceil(captureViewport.height);

      const context = sourceCanvas.getContext("2d");

      if (!context) {
        throw new Error("Could not create the capture canvas.");
      }

      let renderTask;

      try {
        renderTask = page.render({
          canvasContext: context,
          viewport: captureViewport,
        });

        await renderTask.promise;

        const left = Math.max(
          0,
          Math.floor(x * ratioX)
        );

        const top = Math.max(
          0,
          Math.floor(y * ratioY)
        );

        const right = Math.min(
          sourceCanvas.width,
          Math.ceil((x + width) * ratioX)
        );

        const bottom = Math.min(
          sourceCanvas.height,
          Math.ceil((y + height) * ratioY)
        );

        const cropWidth = right - left;
        const cropHeight = bottom - top;

        if (cropWidth <= 0 || cropHeight <= 0) {
          throw new Error(
            "The selected region is outside the PDF page."
          );
        }

        const outputCanvas = document.createElement("canvas");

        outputCanvas.width = cropWidth;
        outputCanvas.height = cropHeight;

        const outputContext = outputCanvas.getContext("2d");

        if (!outputContext) {
          throw new Error("Could not create the cropped image.");
        }

        outputContext.drawImage(
          sourceCanvas,
          left,
          top,
          cropWidth,
          cropHeight,
          0,
          0,
          cropWidth,
          cropHeight
        );

        return outputCanvas.toDataURL("image/png");
      } finally {
        try {
          renderTask?.cancel();
        } catch {
          // The render may already have completed.
        }

        sourceCanvas.width = 0;
        sourceCanvas.height = 0;
      }
    };

    regionCaptureRef.current = captureRegion;

    return () => {
      if (regionCaptureRef.current === captureRegion) {
        regionCaptureRef.current = null;
      }
    };
  }, [page, currentPage, regionCaptureRef]);

  // Extract original PDF text as separate objects inside a selected region.
useEffect(() => {
  if (!regionExtractRef) return;

  const extractRegionText = async (region) => {
    if (!page) {
      throw new Error("PDF page is not loaded.");
    }

    if (region.pageNumber !== currentPage) {
      throw new Error("Select a region on the current page.");
    }

    const viewport = page.getViewport({ scale });
    const textContent = await page.getTextContent();

    // Apply the viewport transform to a PDF text transform.
    const transformPoint = (matrix, point) => {
      const [a, b, c, d, e, f] = matrix;
      const [x, y] = point;

      return [
        a * x + c * y + e,
        b * x + d * y + f,
      ];
    };

    const multiplyTransforms = (m1, m2) => {
      const [a, b, c, d, e, f] = m1;
      const [g, h, i, j, k, l] = m2;

      return [
        a * g + c * h,
        b * g + d * h,
        a * i + c * j,
        b * i + d * j,
        a * k + c * l + e,
        b * k + d * l + f,
      ];
    };

    const extracted = [];

    for (const item of textContent.items) {
      if (!item.str?.trim() || !item.transform) continue;

      const tx = multiplyTransforms(
        viewport.transform,
        item.transform
      );

      const [left, baselineY] = [tx[4], tx[5]];
      const fontHeight = Math.max(
        Math.hypot(tx[2], tx[3]),
        1
      );

      const textWidth = Math.max(
        item.width * viewport.scale,
        1
      );

      // Give the text box additional height to avoid clipping.
      const textHeight = fontHeight * 1.5;
      const textY = baselineY - fontHeight * 1.15;

      const intersects =
        left < region.x + region.width &&
        left + textWidth > region.x &&
        textY < region.y + region.height &&
        textY + textHeight > region.y;

      if (!intersects) continue;

      extracted.push({
        text: item.str,
        x: left - region.x,
        y: textY - region.y,
        width: textWidth,
        height: textHeight,
        fontSize: fontHeight,
        fontName: item.fontName || "sans-serif",
      });
    }

    console.log("PDF.js text items:", textContent.items.length);
    console.log("Extracted region text:", extracted.length);

    return extracted;
  };

  regionExtractRef.current = extractRegionText;

  return () => {
    if (regionExtractRef.current === extractRegionText) {
      regionExtractRef.current = null;
    }
  };
}, [page, currentPage, scale, regionExtractRef]);


useEffect(() => {
  if (!regionBackgroundCaptureRef) return;

  const captureRegionWithoutBackground = async (region) => {
    if (!pdf || !region) {
      throw new Error("PDF document or selected region is missing.");
    }

    const page = await pdf.getPage(region.pageNumber);
    const scale = 4;
    const viewport = page.getViewport({ scale });

    // Render the PDF page at high resolution.
    const pageCanvas = document.createElement("canvas");
    const pageContext = pageCanvas.getContext("2d");

    if (!pageContext) {
      throw new Error("Could not create PDF canvas context.");
    }

    pageCanvas.width = Math.ceil(viewport.width);
    pageCanvas.height = Math.ceil(viewport.height);

    await page.render({
      canvasContext: pageContext,
      viewport,
    }).promise;

    // Convert the selected region into PDF canvas coordinates.
    const cropX = Math.max(0, Math.floor(region.x * scale));
    const cropY = Math.max(0, Math.floor(region.y * scale));
    const cropWidth = Math.min(
      Math.ceil(region.width * scale),
      pageCanvas.width - cropX
    );
    const cropHeight = Math.min(
      Math.ceil(region.height * scale),
      pageCanvas.height - cropY
    );

    if (cropWidth <= 0 || cropHeight <= 0) {
      throw new Error("Selected region is outside the PDF page.");
    }

    // Create a separate transparent output canvas.
    const outputCanvas = document.createElement("canvas");
    const outputContext = outputCanvas.getContext("2d", {
      willReadFrequently: true,
    });

    if (!outputContext) {
      throw new Error("Could not create output canvas context.");
    }

    outputCanvas.width = cropWidth;
    outputCanvas.height = cropHeight;

    // Copy the selected region.
    outputContext.drawImage(
      pageCanvas,
      cropX,
      cropY,
      cropWidth,
      cropHeight,
      0,
      0,
      cropWidth,
      cropHeight
    );

    // Remove white and near-white background pixels.
    const imageData = outputContext.getImageData(
      0,
      0,
      cropWidth,
      cropHeight
    );

    const pixels = imageData.data;

    for (let i = 0; i < pixels.length; i += 4) {
      const red = pixels[i];
      const green = pixels[i + 1];
      const blue = pixels[i + 2];

      const brightness = (red + green + blue) / 3;
      const minimum = Math.min(red, green, blue);

      // Completely remove almost-white pixels.
      if (red >= 245 && green >= 245 && blue >= 245) {
        pixels[i + 3] = 0;
      }
      // Partially remove light grey/near-white pixels.
      else if (brightness >= 225 && minimum >= 215) {
        const opacity = Math.min(
          255,
          Math.max(0, ((245 - minimum) / 30) * 255)
        );

        pixels[i + 3] = Math.min(pixels[i + 3], opacity);
      }
    }

    outputContext.putImageData(imageData, 0, 0);

    // Release the temporary page canvas.
    pageCanvas.width = 0;
    pageCanvas.height = 0;

    return outputCanvas.toDataURL("image/png");
  };

  regionBackgroundCaptureRef.current =
    captureRegionWithoutBackground;

  return () => {
    regionBackgroundCaptureRef.current = null;
  };
}, [pdf, regionBackgroundCaptureRef]);



  useEffect(() => {
    let cancelled = false;

    async function loadPage() {
      setPage(null);

      if (!pdf) return;

      try {
        const loadedPage = await pdf.getPage(currentPage);
       

        if (!cancelled) {
          setPage(loadedPage);
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Unable to load PDF page:", error);
          setPage(null);
        }
      }
    }

    loadPage();

    return () => {
      cancelled = true;
    };
  }, [pdf, currentPage]);

  if (!pdf) return null;

  if (!page) {
    return (
      <div className="flex items-center justify-center">
        <p className="text-sm text-gray-500">Loading page...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <div className="relative inline-block">
        <PdfPage page={page} scale={scale} />

        <PdfTextLayer
          page={page}
          scale={scale}
          removedPdfTexts={removedPdfTexts}
          editedTexts={editedTexts}
          selectedPdfText={selectedPdfText}
          onSelectText={onSelectText}
          onEditPdfText={onEditPdfText}
          onRemovePdfText={onRemovePdfText}
        />

      </div>
    </div>
  );
}

export default PdfViewer;