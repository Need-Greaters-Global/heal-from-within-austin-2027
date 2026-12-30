// Shrinks a picture in the browser before it is sent: a camera file is several
// megabytes and the page draws it a few hundred pixels wide. Always a JPEG,
// because Safari quietly hands back a PNG when asked for WebP.
const MAX_SIDE = 1400

export async function shrinkPhoto(file) {
  let bitmap
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    throw new Error('That file could not be opened as a picture. Use a JPEG or PNG.')
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const context = canvas.getContext('2d')
  // A transparent PNG would otherwise come out on black.
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.84))
  if (!blob) throw new Error('The picture could not be prepared. Try another one.')
  return blob
}
