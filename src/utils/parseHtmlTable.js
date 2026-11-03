function parseHtmlTable(html) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");

  // Word often wraps the table in extra junk – find the first real <table>
  const table = doc.querySelector("table");
  if (!table) return null;

  const rows = [];
  const trs = table.querySelectorAll("tr");

  trs.forEach((tr) => {
    const cells = [];
    tr.querySelectorAll("td, th").forEach((cell) => {
      const colspan = parseInt(cell.getAttribute("colspan") || "1", 10);
      const rowspan = parseInt(cell.getAttribute("rowspan") || "1", 10);

      // Clean text + basic styles
      const text = (cell.innerText || cell.textContent || "").trim();
      const isBold = cell.querySelector("b, strong") || window.getComputedStyle(cell).fontWeight >= 600;
      const isItalic = !!cell.querySelector("i, em");

      cells.push({
        text,
        colspan,
        rowspan,
        bold: isBold,
        italic: isItalic,
        align: cell.style.textAlign || "left",
      });
    });

    if (cells.length) rows.push(cells);
  });

  if (rows.length === 0) return null;

  // Rough size estimate
  const preferredWidth = Math.min(700, Math.max(300, rows[0].length * 110));
  const preferredHeight = Math.min(500, Math.max(80, rows.length * 28));

  return { rows, preferredWidth, preferredHeight };
}