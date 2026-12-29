const SIDE = 320
const MAX_INPUT = 15 * 1024 * 1024

export class ImageError extends Error {}

/** Recorta no centro e reduz para 320 px. Recodificar também remove localização e outros metadados da foto. */
export async function toAvatar(file: File): Promise<Blob> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new ImageError('Use uma imagem JPEG, PNG ou WebP.')
  if (file.size > MAX_INPUT) throw new ImageError('A imagem passa de 15 MB. Escolha uma menor.')
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new ImageError('Não foi possível abrir essa imagem.')
  }
  const side = Math.min(bitmap.width, bitmap.height)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIDE
  canvas
    .getContext('2d')
    ?.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, SIDE, SIDE)
  bitmap.close()
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', 0.85))
  if (!blob) throw new ImageError('Não foi possível preparar essa imagem.')
  return blob
}
