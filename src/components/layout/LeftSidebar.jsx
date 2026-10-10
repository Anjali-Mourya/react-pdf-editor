import PageThumbnail from "../pdf/PageThumbnail";

function LeftSidebar({
  pdf,
  currentPage,
  onPageSelect,
}) {
  if (!pdf) {
    return (
      <aside className="w-56 shrink-0 border-r border-gray-200 bg-white">
        <div className="border-b border-gray-200 px-4 py-4">
          <h2 className="text-sm font-semibold text-gray-900">
            Pages
          </h2>
        </div>

        <div className="flex h-[calc(100%-57px)] items-center justify-center px-4 text-center">
          <p className="text-sm text-gray-400">
            No PDF opened
          </p>
        </div>
      </aside>
    );
  }

  return (
    <aside className="w-56 shrink-0 overflow-y-auto border-r border-gray-200 bg-gray-50">
      <div className="sticky top-0 z-10 border-b border-gray-200 bg-white px-4 py-4">
        <h2 className="text-sm font-semibold text-gray-900">
          Pages
        </h2>

        <p className="mt-1 text-xs text-gray-500">
          {pdf.numPages} pages
        </p>
      </div>

      <div className="p-3">
        {Array.from(
          { length: pdf.numPages },
          (_, index) => index + 1
        ).map((pageNumber) => (
          <PageThumbnail
            key={pageNumber}
            pdf={pdf}
            pageNumber={pageNumber}
            selected={currentPage === pageNumber}
            onClick={onPageSelect}
          />
        ))}
      </div>
    </aside>
  );
}

export default LeftSidebar;