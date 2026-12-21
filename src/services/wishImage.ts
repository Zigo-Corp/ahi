import { supabase } from '@lib/supabaseClient';
import { isValidHttpUrl } from '@services/wishlist';

/**
 * Foto de una ilusión, tres vías:
 *  a) Subir foto del teléfono: se redimensiona/comprime en el
 *     cliente (máx. 1200 px, JPEG) y sube al bucket público
 *     'wish-images' en la carpeta del dueño (ver migración 0002).
 *     En modo demo sin Supabase queda como data URL local.
 *  b) Pegar la URL de una imagen.
 *  c) Al pegar el enlace de compra, leer su og:image con
 *     api.microlink.io (CORS público). Fallo = silencio, nunca
 *     bloquea guardar.
 */

const MAX_DIMENSION = 1200;
const JPEG_QUALITY = 0.82;

async function compressImage(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No pudimos preparar la foto.');
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('No pudimos preparar la foto.'))),
      'image/jpeg',
      JPEG_QUALITY
    );
  });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('No pudimos leer la foto.'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Sube la foto y devuelve su URL pública. Sin sesión/Supabase
 * (demo) devuelve la foto comprimida como data URL local.
 */
export async function uploadWishImage(
  ownerId: string | null,
  file: File
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Ese archivo no es una imagen. Elige una foto.');
  }
  const compressed = await compressImage(file);
  if (!supabase || !ownerId) return blobToDataUrl(compressed);

  const path = `${ownerId}/${crypto.randomUUID()}.jpg`;
  const { error } = await supabase.storage
    .from('wish-images')
    .upload(path, compressed, { contentType: 'image/jpeg', upsert: false });
  if (error) {
    throw new Error(
      'No pudimos subir la foto. Si aún no corres la migración 0002 en Supabase, hazlo y reintenta; o guarda sin foto por ahora.'
    );
  }
  return supabase.storage.from('wish-images').getPublicUrl(path).data.publicUrl;
}

/**
 * Intenta leer la imagen del producto (og:image) desde el enlace
 * de compra. Devuelve null en silencio si no se puede.
 */
export async function fetchLinkImage(link: string): Promise<string | null> {
  const url = link.trim();
  if (!isValidHttpUrl(url)) return null;
  try {
    const response = await fetch(
      `https://api.microlink.io?url=${encodeURIComponent(url)}&meta=false&data.image.selector=meta[property="og:image"]&data.image.attr=content&data.image.type=url`,
      { signal: AbortSignal.timeout(8000) }
    );
    if (!response.ok) return null;
    const json = (await response.json()) as {
      data?: { image?: { url?: string } | string };
    };
    const image = json.data?.image;
    const imageUrl = typeof image === 'string' ? image : image?.url;
    return imageUrl && isValidHttpUrl(imageUrl) ? imageUrl : null;
  } catch {
    return null;
  }
}
