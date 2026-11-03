
import { useEffect } from "react";

function useKeyboardShortcuts({
  selectedElementId,
  onDelete,
  onCopy,
  onPaste,
  onCut,
  onDuplicate,
  hasInternalClipboard,
  onUndo,
  onRedo,

  // PDF region copy/paste
  pdfCopyRegion,
  activeTool,
  hasCopiedPdfRegion,
  onCopyPdfRegion,
  onPastePdfRegion,
}) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      const activeElement = document.activeElement;

      const isTyping =
        activeElement?.tagName === "INPUT" ||
        activeElement?.tagName === "TEXTAREA" ||
        activeElement?.isContentEditable;

      // Preserve normal text-editing shortcuts.
      if (isTyping) return;

      const isMac = /Mac|iPhone|iPad/.test(
        navigator.platform || ""
      );

      const modifier = isMac ? event.metaKey : event.ctrlKey;
      const key = event.key.toLowerCase();
      if (event.ctrlKey && event.key.toLowerCase() === "c") {
  console.log("CTRL+C detected by keyboard hook");
  console.log("Active tool:", activeTool);
}

      if (!modifier) {
        if (
          (event.key === "Delete" || event.key === "Backspace") &&
          selectedElementId
        ) {
          event.preventDefault();
          onDelete?.(selectedElementId);
        }

        return;
      }

      if (key === "z" && event.shiftKey) {
        event.preventDefault();
        onRedo?.();
        return;
      }

      if (key === "z") {
        event.preventDefault();
        onUndo?.();
        return;
      }

      if (key === "y") {
        event.preventDefault();
        onRedo?.();
        return;
      }

      // Ctrl+C: copy the PDF region when the region tool is active.
      if (key === "c" && activeTool === "pdf-region-copy") {
        if (!pdfCopyRegion) return;

        event.preventDefault();
        onCopyPdfRegion?.();
        return;
      }

      // Ctrl+V: paste a copied PDF region when the region tool is active.
      if (
        key === "v" &&
        activeTool === "pdf-region-copy" &&
        hasCopiedPdfRegion
      ) {
        event.preventDefault();
        onPastePdfRegion?.();
        return;
      }

      // Preserve existing element-copy behavior.
      if (key === "c" && selectedElementId) {
        event.preventDefault();
        onCopy?.(selectedElementId);
        return;
      }

      // Preserve existing element-paste behavior.
      if (key === "v" && hasInternalClipboard) {
        event.preventDefault();
        onPaste?.();
        return;
      }

      if (key === "x" && selectedElementId) {
        event.preventDefault();
        onCut?.(selectedElementId);
        return;
      }

      if (key === "d" && selectedElementId) {
        event.preventDefault();
        onDuplicate?.(selectedElementId);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    selectedElementId,
    onDelete,
    onCopy,
    onPaste,
    onCut,
    onDuplicate,
    hasInternalClipboard,
    onUndo,
    onRedo,
    pdfCopyRegion,
    activeTool,
    hasCopiedPdfRegion,
    onCopyPdfRegion,
    onPastePdfRegion,
  ]);
}

export default useKeyboardShortcuts;
