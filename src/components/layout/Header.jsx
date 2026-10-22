import { useRef } from "react";

function Header({
  onFilesSelect,
  pdf,
  onDownload,
  onRecognizeText,
  onPreview,
  ocrLoading = false,
  onSaveAs,
}) {
  const multipleInputRef = useRef(null);

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-gray-200 bg-white px-5">
      <h1 className="text-lg font-semibold text-gray-900">
        PDF Editor
      </h1>

      <input
        ref={multipleInputRef}
        type="file"
        accept="application/pdf,.pdf"
        multiple
        className="hidden"
        onChange={(event) => {
          const files = Array.from(
            event.target.files ?? []
          );

          if (files.length) {
            onFilesSelect?.(files);
          }

          event.target.value = "";
        }}
      />

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() =>
            multipleInputRef.current?.click()
          }
          className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          Choose PDF
        </button>

        <button
          type="button"
          disabled={!pdf || ocrLoading}
          onClick={onRecognizeText}
          className="rounded-lg cursor-pointer bg-amber-500 px-3 py-2 text-sm text-white disabled:opacity-50"
        >
          {ocrLoading
            ? "Recognizing..."
            : "Recognize Text (OCR)"}
        </button>

        <button
          type="button"
          disabled={!pdf}
          onClick={onPreview}
          className="rounded-lg cursor-pointer bg-gray-700 px-3 py-2 text-sm text-white transition hover:bg-gray-800 disabled:opacity-50"
        >
          Preview PDF
        </button>
<button
          type="button"
          disabled={!pdf}
         onClick={onSaveAs}
          className="rounded-lg cursor-pointer bg-emerald-600 px-3 py-2 text-sm text-white transition hover:bg-emerald-700 disabled:opacity-50"
        >
          Save as New
        </button>
        <button
          type="button"
          disabled={!pdf}
          onClick={onDownload}
          className="rounded-lg cursor-pointer bg-blue-600 px-3 py-2 text-sm text-white disabled:opacity-50"
        >
          Download PDF
        </button>
      </div>
    </header>
  );
}

export default Header;