// A cell starting with = + - @ could run as a formula in Excel, so it gets a leading quote mark.
const cell = (value) => {
  let text = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};

export const toCsv = (headers, rows) => [headers, ...rows].map((row) => row.map(cell).join(',')).join('\r\n');
