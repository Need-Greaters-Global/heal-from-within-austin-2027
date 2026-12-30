// Most of what is exported was typed by strangers into a public form, and a
// spreadsheet runs a cell that starts like a formula. An apostrophe in front
// makes it plain text. Phone numbers and plain numbers are left alone.
export function csvCell(value) {
  const text = String(value ?? '')
  const risky = /^[\s]*[=+\-@]/.test(text) && !/^[+-]?[\d\s().-]+$/.test(text)
  return `"${(risky ? `'${text}` : text).replace(/"/g, '""')}"`
}

export const toCsv = (rows) => rows.map((row) => row.map(csvCell).join(',')).join('\n')

// Builds a CSV in the browser and hands it straight to the user. Shared by the
// admin tables that offer an export, so they all quote and escape identically.
export function downloadCsv(filename, header, rows) {
  const csv = toCsv([header, ...rows])
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
