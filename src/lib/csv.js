// Builds a CSV in the browser and hands it straight to the user. Shared by the
// admin tables that offer an export, so they all quote and escape identically.
export function downloadCsv(filename, header, rows) {
  const esc = (c) => `"${String(c ?? '').replace(/"/g, '""')}"`
  const csv = [header, ...rows].map((r) => r.map(esc).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
