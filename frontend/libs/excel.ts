/** Text that Excel must not read as a formula, the visitors type it */
const plain = (text: string) => (/^[=+\-@\t\r]/.test(text) ? `'${text}` : text);

/** Keeps the zero or the plus at the start of a phone, only for checked phone numbers */
export const phoneCell = (phone: string) => ({ formula: `="${phone}"` });

type Cell = string | { formula: string };

/** Rows as text for a file. UTF-16 with tabs, because Excel opens it right in every language of Windows. */
export const toTable = (rows: Cell[][]) =>
  rows
    .map((row) =>
      row
        .map((cell) => `"${(typeof cell === "string" ? plain(cell) : cell.formula).replaceAll('"', '""')}"`)
        .join("\t"),
    )
    .join("\r\n");

export function downloadTable(fileName: string, rows: Cell[][]) {
  const units = Uint16Array.from([
    0xfeff,
    ...toTable(rows)
      .split("")
      .map((letter) => letter.charCodeAt(0)),
  ]);
  const url = URL.createObjectURL(new Blob([units], { type: "text/csv;charset=utf-16le" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  // Safari starts the download a little later
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
