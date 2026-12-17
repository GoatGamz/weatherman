function csvCell(value) {
  let text = String(value ?? "");
  // Keep user-supplied place names from being interpreted as spreadsheet formulas.
  if (typeof value === "string" && /^\s*[=+@-]/.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}

export function tripCsv({ days, ...trip }) {
  const rows = days.map(day => ({ ...trip, ...day }));
  const columns = Object.keys(rows[0]);
  return [
    columns.join(","),
    ...rows.map(row => columns.map(key => csvCell(row[key])).join(",")),
  ].join("\r\n");
}
