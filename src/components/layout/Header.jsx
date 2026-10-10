import PdfUploader from "../pdf/PdfUploader";

function Header({
onFileSelect,
pdf,
onDownload,
onRecognizeText,
ocrLoading = false,
}) {
return ( <header className="flex h-16 shrink-0 items-center justify-between border-b border-gray-200 bg-white px-5"> <div> <h1 className="text-lg font-semibold text-gray-900">
PDF Editor </h1> </div>

```
  <div className="flex items-center gap-3">
    <PdfUploader onFileSelect={onFileSelect} />

    <button
      type="button"
      disabled={!pdf || ocrLoading}
      onClick={onRecognizeText}
      className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-white hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {ocrLoading ? "Recognizing..." : "Recognize Text (OCR)"}
    </button>

    <button
      type="button"
      disabled={!pdf}
      onClick={onDownload}
      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
    >
      Download PDF
    </button>
  </div>
</header>


);
}

export default Header;
