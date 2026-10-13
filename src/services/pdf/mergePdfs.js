
import { PDFDocument } from "pdf-lib";

export async function mergePdfs(files) {
  if (!files || files.length < 2) {
    throw new Error("Select at least two PDF files to merge.");
  }

  const mergedPdf = await PDFDocument.create();

  for (const file of files) {
    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      throw new Error(`${file.name} is not a PDF file.`);
    }

    const bytes = await file.arrayBuffer();
    const sourcePdf = await PDFDocument.load(bytes);

    const pages = await mergedPdf.copyPages(
      sourcePdf,
      sourcePdf.getPageIndices()
    );

    pages.forEach((page) => mergedPdf.addPage(page));
  }

  return await mergedPdf.save();
}