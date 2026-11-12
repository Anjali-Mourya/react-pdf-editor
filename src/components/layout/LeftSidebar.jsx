
import PageThumbnail from "../pdf/PageThumbnail";

function LeftSidebar({
  documents = [],
  activeDocumentId,
  onDocumentSelect,
  onRemoveDocument,
  pdf,
  currentPage,
  onPageSelect,
  pageOrder = [],
}) {
  return (
    <aside className="flex w-60 shrink-0 flex-col overflow-hidden border-r border-gray-200 bg-gray-50">
      {/* OPEN DOCUMENTS */}
      <div className="shrink-0 border-b border-gray-200 bg-white">
        <div className="px-4 pt-4">
          <h2 className="text-sm font-semibold text-gray-900">
            PDF Workspace
          </h2>
        </div>

        <div className="mt-3 border-b border-gray-200 px-4 py-3">
          <h3 className="text-xs font-medium text-blue-600">
            Open PDFs ({documents.length})
          </h3>
        </div>

        <div className="max-h-52 overflow-y-auto px-2 py-3">
          {documents.length === 0 ? (
            <p className="px-2 py-3 text-sm text-gray-400">
              No PDFs uploaded
            </p>
          ) : (
            documents.map((document) => {
              const isActive = document.id === activeDocumentId;

              return (
                <div
                  key={document.id}
                  className={`mb-1 flex items-center gap-1 rounded-lg ${
                    isActive
                      ? "border border-blue-200 bg-blue-50"
                      : "border border-transparent"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onDocumentSelect?.(document.id)}
                    title={document.file.name}
                    className="flex min-w-0 flex-1 items-center gap-2 px-2 py-2 text-left"
                  >
                    <span className="shrink-0 text-red-500">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <path d="M14 2v6h6" />
                        <path d="M8 13h8M8 17h8" />
                      </svg>
                    </span>

                    <span className="min-w-0 flex-1">
                      <span
                        className={`block truncate text-xs font-medium ${
                          isActive ? "text-blue-700" : "text-gray-700"
                        }`}
                      >
                        {document.file.name}
                      </span>

                      <span className="mt-1 block text-[11px] text-gray-500">
                        {isActive
                          ? pageOrder.length
                          : document.pdf.numPages}{" "}
                        pages
                      </span>
                    </span>
                  </button>

                  <button
                    type="button"
                    title={`Remove ${document.file.name}`}
                    aria-label={`Remove ${document.file.name}`}
                    onClick={() => onRemoveDocument?.(document.id)}
                    className="mr-1 shrink-0 rounded-md px-2 py-1 text-lg leading-none text-gray-400 hover:bg-red-100 hover:text-red-600"
                  >
                    ×
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* EXISTING PAGES SECTION */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="sticky top-0 z-10 border-b border-gray-200 bg-white px-4 py-3">
          <h2 className="text-sm font-semibold text-gray-900">
            Pages
          </h2>

          {pdf && (
            <p className="mt-1 text-xs text-gray-500">
              Page {currentPage} of {pdf.numPages}
            </p>
          )}
        </div>

        {!pdf ? (
          <div className="flex h-40 items-center justify-center px-4 text-center">
            <p className="text-sm text-gray-400">
              Select a PDF to view its pages
            </p>
          </div>
        ) : (
          <div className="p-3">
            {(pageOrder.length > 0
              ? pageOrder
              : Array.from({ length: pdf.numPages }, (_, index) => ({
                  id: `page-${index}`,
                  sourcePageIndex: index,
                  rotation: 0,
                }))
            ).map((item, index) => {
              const sourcePageNumber = item.sourcePageIndex + 1;

              return (
                <PageThumbnail
                  key={item.id}
                  pdf={pdf}
                  pageNumber={sourcePageNumber}
                  displayPageNumber={index + 1}
                  rotation={item.rotation ?? 0}
                  selected={currentPage === sourcePageNumber}
                  onClick={onPageSelect}
                />
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}

export default LeftSidebar;
