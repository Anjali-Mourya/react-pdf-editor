
import { useState } from "react";
import PageThumbnail from "../pdf/PageThumbnail";

function LeftSidebar({
  documents = [],
  activeDocumentId,
  onDocumentSelect,
  onRemoveDocument,
  pdf,
  recentHistory = [],
  onRestoreRecent,
  onDeleteRecent,
  currentPage,
  onPageSelect,
  pageOrder = [],
  className = "",
}) {
  const [activeSidebarTab, setActiveSidebarTab] = useState("open");
  return (
    <aside className={`app-panel flex w-60 shrink-0 flex-col overflow-hidden border-r border-gray-200 bg-gray-50 ${className}`}>
     
{/* DOCUMENTS AND RECENT HISTORY */}
  <div className="shrink-0 border-b border-gray-200 bg-white">
  <div className="app-panel-heading px-4 pt-4">
    <h2 className="text-sm font-semibold text-gray-900">
      PDF Workspace
    </h2>
  </div>

  {/* Tabs */}
  <div className="app-sidebar-tabs mt-3 flex border-b border-gray-200">
    <button
      type="button"
      onClick={() => setActiveSidebarTab("open")}
      aria-current={activeSidebarTab === "open" ? "page" : undefined}
      className={`flex-1 cursor-pointer border-b-2 px-4 py-4 text-xs font-medium ${
        activeSidebarTab === "open"
          ? "border-blue-600 text-blue-600"
          : "border-transparent text-gray-500"
      }`}
    >
      Open PDFs ({documents.length})
    </button>

    <button
      type="button"
      onClick={() => setActiveSidebarTab("recent")}
      aria-current={activeSidebarTab === "recent" ? "page" : undefined}
      className={`flex-1 cursor-pointer border-b-2 px-4 py-4 text-xs font-medium ${
        activeSidebarTab === "recent"
          ? "border-blue-600 text-blue-600"
          : "border-transparent text-gray-500"
      }`}
    >
      Recent ({recentHistory.length})
    </button>
  </div>

  {/* Open PDFs */}
  {activeSidebarTab === "open" && (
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
              className={`app-doc-item mb-1 flex items-center gap-1 rounded-lg border ${
                isActive
                  ? ""
                  : "border-transparent"
              }`}
              data-active={isActive}
            >
              <button
                type="button"
                onClick={() => onDocumentSelect?.(document.id)}
                title={document.file.name}
                className="flex cursor-pointer min-w-0 flex-1 items-center gap-2 px-2 py-2 text-left"
              >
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
                className="mr-1 cursor-pointer  shrink-0 rounded-md px-2 py-1 text-lg leading-none text-gray-400 hover:bg-red-100 hover:text-red-600"
              >
                ×
              </button>
            </div>
          );
        })
      )}
    </div>
  )}

  {/* Recent History */}
  {activeSidebarTab === "recent" && (
    <div className="max-h-52 overflow-y-auto px-2 py-3">
      {recentHistory.length === 0 ? (
        <p className="px-2 py-3 text-sm text-gray-400">
          No recent PDFs
        </p>
      ) : (
        recentHistory.map((item) => (
          <div
            key={item.id}
            className="mb-2 rounded-lg border border-gray-200 bg-white p-2"
          >
            <p
              className="truncate text-xs font-medium text-gray-700"
              title={item.fileName}
            >
              {item.fileName}
            </p>

            <p className="mt-1 text-[11px] text-gray-500">
              Last opened/edited:{" "}
              {new Date(item.updatedAt).toLocaleDateString()}
            </p>
            <div className="mt-2 flex items-center justify-between">
  <button
    type="button"
    onClick={() => onRestoreRecent?.(item)}
    className="rounded cursor-pointer px-2 py-1 text-xs font-medium bg-blue-500 text-white hover:bg-blue-600"
  >
    Reopen PDF →
  </button>

  <button
    type="button"
    onClick={() => onDeleteRecent?.(item.id)}
    title="Delete PDF"
    aria-label={`Delete ${item.fileName}`}
    className="rounded-md cursor-pointer p-2 text-gray-400 hover:bg-red-50 hover:text-red-600"
  >
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
    </svg>
  </button>
</div>
          </div>
        ))
      )}
    </div>
  )}
</div>


      {/* EXISTING PAGES SECTION */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="app-panel-heading sticky top-0 z-10 border-b border-gray-200 bg-white px-4 py-3">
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
