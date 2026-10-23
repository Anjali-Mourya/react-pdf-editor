
import { useEffect, useRef, useState } from "react";

function createPageId() {
  return typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random()}`;
}

function PagePreview({ pdf, item, selected, onClick, onDragStart, onDragOver, onDrop }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    let renderTask;

    async function renderPage() {
      try {
        const page = await pdf.getPage(item.sourcePageIndex + 1);
        if (cancelled || !canvasRef.current) return;

        const canvas = canvasRef.current;
        const context = canvas.getContext("2d");
        if (!context) return;

        const rotation =
          ((page.rotate + item.rotation) % 360 + 360) % 360;

        const viewport = page.getViewport({
          scale: 0.35,
          rotation,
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
          console.error("Could not render managed page:", error);
        }
      }
    }

    renderPage();

    return () => {
      cancelled = true;
      if (renderTask) {
        try {
          renderTask.cancel();
        } catch {
          // The render may already have completed.
        }
      }
    };
  }, [pdf, item.sourcePageIndex, item.rotation]);

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onDragEnd={() => {}}
      className={`relative rounded-xl border-2 p-3 transition ${
        selected
          ? "border-blue-500 bg-blue-50"
          : "border-gray-200 bg-white hover:border-gray-400"
      }`}
    >
      <button
        type="button"
        onClick={onClick}
        aria-label={`Select page ${item.sourcePageIndex + 1}`}
        className="flex min-h-48 w-full flex-col items-center justify-center rounded-lg bg-gray-100 p-2"
      >
        <canvas
          ref={canvasRef}
          className="max-h-56 max-w-full bg-white shadow-sm"
        />
      </button>

      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-gray-700">
          Page {item.sourcePageIndex + 1}
        </span>

        <span className="text-xs text-gray-500">
          {item.rotation ? `${item.rotation}°` : ""}
        </span>
      </div>

      {selected && (
        <span className="absolute right-2 top-2 rounded-full bg-blue-600 px-2 py-1 text-xs text-white">
          Selected
        </span>
      )}
    </div>
  );
}

function ManagePagesModal({
  pdf,
  pageOrder,
  onChange,
  onClose,
}) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [draggedId, setDraggedId] = useState(null);
  const [message, setMessage] = useState("");

  if (!pdf || !Array.isArray(pageOrder)) return null;

  const selectedPages = pageOrder.filter((page) =>
    selectedIds.includes(page.id)
  );

  function toggleSelection(id) {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((selectedId) => selectedId !== id)
        : [...current, id]
    );
    setMessage("");
  }

  function movePage(draggedPageId, targetPageId) {
    if (!draggedPageId || draggedPageId === targetPageId) return;

    const next = [...pageOrder];
    const fromIndex = next.findIndex((page) => page.id === draggedPageId);
    const toIndex = next.findIndex((page) => page.id === targetPageId);

    if (fromIndex < 0 || toIndex < 0) return;

    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);

    onChange(next);
    setMessage("");
  }

  function duplicateSelected() {
    if (selectedPages.length === 0) {
      setMessage("Select at least one page to duplicate.");
      return;
    }

    const next = [...pageOrder];
    const newIds = [];

    selectedPages.forEach((selectedPage) => {
      const index = next.findIndex(
        (page) => page.id === selectedPage.id
      );

      const duplicate = {
        ...selectedPage,
        id: createPageId(),
      };

      next.splice(index + 1, 0, duplicate);
      newIds.push(duplicate.id);
    });

    onChange(next);
    setSelectedIds(newIds);
    setMessage("Selected page copies added.");
  }

  function deleteSelected() {
    if (selectedIds.length === 0) {
      setMessage("Select one or more pages to delete.");
      return;
    }

    if (selectedIds.length >= pageOrder.length) {
      setMessage("A PDF must contain at least one page.");
      return;
    }

    onChange(
      pageOrder.filter((page) => !selectedIds.includes(page.id))
    );

    setSelectedIds([]);
    setMessage("Selected pages removed from the page plan.");
  }

  function rotateSelected(amount) {
    if (selectedIds.length === 0) {
      setMessage("Select one or more pages to rotate.");
      return;
    }

    onChange(
      pageOrder.map((page) =>
        selectedIds.includes(page.id)
          ? {
              ...page,
              rotation:
                ((page.rotation + amount) % 360 + 360) % 360,
            }
          : page
      )
    );

    setMessage("");
  }

  function resetPagePlan() {
    const confirmed = window.confirm(
      "Reset page order, duplicates, deletions, and rotations?"
    );

    if (!confirmed) return;

    onChange(
      Array.from({ length: pdf.numPages }, (_, index) => ({
        id: createPageId(),
        sourcePageIndex: index,
        rotation: 0,
      }))
    );

    setSelectedIds([]);
    setMessage("Page plan reset.");
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-6">
      <div className="flex max-h-[95vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <header className="flex items-center justify-between border-b px-5 py-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Manage Pages
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Drag to reorder. Select pages to duplicate, rotate, or delete.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3 py-2 text-gray-600 hover:bg-gray-100"
          >
            Close
          </button>
        </header>

        <div className="flex flex-wrap items-center gap-2 border-b px-5 py-3">
          <button
            type="button"
            onClick={() => rotateSelected(-90)}
            className="rounded-lg border px-3 py-2 text-sm hover:bg-gray-50"
          >
            ↶ Rotate left
          </button>

          <button
            type="button"
            onClick={() => rotateSelected(90)}
            className="rounded-lg border px-3 py-2 text-sm hover:bg-gray-50"
          >
            ↷ Rotate right
          </button>

          <button
            type="button"
            onClick={duplicateSelected}
            className="rounded-lg border px-3 py-2 text-sm hover:bg-gray-50"
          >
            Duplicate
          </button>

          <button
            type="button"
            onClick={deleteSelected}
            className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
          >
            Delete
          </button>

          <div className="flex-1" />

          <span className="text-sm text-gray-500">
            {pageOrder.length} pages · {selectedIds.length} selected
          </span>

          <button
            type="button"
            onClick={resetPagePlan}
            className="rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100"
          >
            Reset
          </button>
        </div>

        {message && (
          <p role="status" className="border-b px-5 py-2 text-sm text-blue-700">
            {message}
          </p>
        )}

        <main className="min-h-0 flex-1 overflow-y-auto bg-gray-50 p-5">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {pageOrder.map((item, index) => (
              <div key={item.id} className="relative">
                <div className="mb-2 text-xs font-medium text-gray-500">
                  Position {index + 1}
                </div>

                <PagePreview
                  pdf={pdf}
                  item={item}
                  selected={selectedIds.includes(item.id)}
                  onClick={() => toggleSelection(item.id)}
                  onDragStart={(event) => {
                    setDraggedId(item.id);
                    event.dataTransfer.effectAllowed = "move";
                    event.dataTransfer.setData("text/plain", item.id);
                  }}
                  onDragOver={(event) => {
                    event.preventDefault();
                    event.dataTransfer.dropEffect = "move";
                  }}
                  onDrop={(event) => {
                    event.preventDefault();
                    const sourceId =
                      event.dataTransfer.getData("text/plain") ||
                      draggedId;

                    movePage(sourceId, item.id);
                    setDraggedId(null);
                  }}
                />
              </div>
            ))}
          </div>
        </main>

        <footer className="flex items-center justify-between gap-3 border-t px-5 py-4">
          <p className="text-xs text-gray-500">
            Changes are currently a page plan; they are not exported until connected to the PDF save workflow.
          </p>

          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Done
          </button>
        </footer>
      </div>
    </div>
  );
}

export default ManagePagesModal;
