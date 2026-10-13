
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
}) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      const activeElement = document.activeElement;

      const isTyping =
        activeElement?.tagName === "INPUT" ||
        activeElement?.tagName === "TEXTAREA" ||
        activeElement?.isContentEditable;

      // Let the browser handle normal text-editing shortcuts.
      if (isTyping) return;

      const isMac = /Mac|iPhone|iPad/.test(
        navigator.platform || ""
      );

      const modifier = isMac ? event.metaKey : event.ctrlKey;
      const key = event.key.toLowerCase();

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

      if (key === "c" && selectedElementId) {
        event.preventDefault();
        onCopy?.(selectedElementId);
        return;
      }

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
  ]);
}

export default useKeyboardShortcuts;