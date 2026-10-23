import { useRef } from "react";
import {
FilePlus2,
ScanText,
Eye,
Files,
Download,
} from "lucide-react";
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
  const buttonClass =
  "inline-flex items-center cursor-pointer justify-center gap-2 rounded-lg border border-gray-200 bg-white px-3.5 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50 hover:border-gray-300 disabled:cursor-not-allowed disabled:opacity-50";

const iconClass = "h-4 w-4 shrink-0 text-gray-600";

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
           className={buttonClass}
        >
           <FilePlus2 className={iconClass} />
          Choose PDF
        </button>

        <button
          type="button"
          disabled={!pdf || ocrLoading}
          onClick={onRecognizeText}
         className={buttonClass}
        >
          <ScanText className={iconClass} />
          {ocrLoading
            ? "Recognizing..."
            : "Recognize Text (OCR)"}
        </button>

        <button
          type="button"
          disabled={!pdf}
          onClick={onPreview}
          className={buttonClass}
        >
           <Eye className={iconClass} />
          Preview PDF
        </button>
<button
          type="button"
          disabled={!pdf}
         onClick={onSaveAs}
          className={buttonClass}
        >
           <Files className={iconClass} />
          Save as New
        </button>
        <button
          type="button"
          disabled={!pdf}
          onClick={onDownload}
         className={buttonClass}
        >
          <Download className={iconClass} />
          Download PDF
        </button>
      </div>
    </header>
  );
}

export default Header;