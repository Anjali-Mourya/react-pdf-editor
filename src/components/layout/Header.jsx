import { useRef } from "react";
import {
FilePlus2,
Eye,
Files,
Download,
} from "lucide-react";
function Header({
  onFilesSelect,
  pdf,
  onDownload,
  onPreview,
  onSaveAs,
}) {
  const multipleInputRef = useRef(null);
  const buttonClass =
  "inline-flex shrink-0 items-center cursor-pointer justify-center gap-2 whitespace-nowrap rounded-lg border border-gray-200 bg-white px-2.5 py-2 text-xs font-semibold shadow-sm transition hover:bg-gray-50 hover:border-gray-300 disabled:cursor-not-allowed disabled:opacity-45 sm:px-3.5 sm:py-2.5 sm:text-sm";

const iconClass = "h-4 w-4 shrink-0 text-gray-600";

  return (
    <header className="app-header flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-gray-200 bg-white px-3 py-2 sm:px-5 lg:h-16 lg:flex-nowrap lg:py-0">
      <div className="app-brand">
        <img
          src={`${import.meta.env.BASE_URL}pwa-icon.svg`}
          alt=""
          className="app-brand-icon"
        />
        <div>
          <h1 className="app-brand-title">PDF Editor</h1>
          <span className="app-brand-caption">Document workspace</span>
        </div>
      </div>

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

      <div className="app-header-actions flex w-full min-w-0 items-center gap-2 overflow-x-auto pb-1 lg:w-auto lg:overflow-visible lg:pb-0">
        <button
          type="button"
          title="Choose PDF"
          aria-label="Choose PDF"
          onClick={() =>
            multipleInputRef.current?.click()
          }
           className={`${buttonClass} app-action-primary`}
        >
           <FilePlus2 className={iconClass} />
          <span className="app-action-label">Choose PDF</span>
        </button>

        <button
          type="button"
          title="Preview PDF"
          aria-label="Preview PDF"
          disabled={!pdf}
          onClick={onPreview}
          className={`${buttonClass} app-action-secondary`}
        >
           <Eye className={iconClass} />
          <span className="app-action-label">Preview PDF</span>
        </button>
<button
          type="button"
          title="Save as New"
          aria-label="Save as New"
          disabled={!pdf}
         onClick={onSaveAs}
          className={`${buttonClass} app-action-secondary`}
        >
           <Files className={iconClass} />
          <span className="app-action-label">Save as New</span>
        </button>
        <button
          type="button"
          title="Download PDF"
          aria-label="Download PDF"
          disabled={!pdf}
          onClick={onDownload}
         className={`${buttonClass} app-action-secondary`}
        >
          <Download className={iconClass} />
          <span className="app-action-label">Download PDF</span>
        </button>
      </div>
    </header>
  );
}

export default Header;