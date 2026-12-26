import { supabase } from '@/lib/supabase';

export const PRODUCT_BUCKET = 'product-images';
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // bucket ki limit se match
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const EXT: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

export function validateImage(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return 'Only JPG, PNG or WebP images can be uploaded.';
  if (file.size > MAX_IMAGE_BYTES) return 'The image must be smaller than 5 MB.';
  return null;
}

/** Image Storage mein upload karta hai aur public URL wapas deta hai (wahi URL database mein save hota hai). */
export async function uploadProductImage(file: File): Promise<string> {
  const path = `products/${crypto.randomUUID()}.${EXT[file.type] ?? 'jpg'}`;
  const { error } = await supabase.storage
    .from(PRODUCT_BUCKET)
    .upload(path, file, { contentType: file.type, cacheControl: '31536000' });
  if (error) throw new Error(error.message);
  return supabase.storage.from(PRODUCT_BUCKET).getPublicUrl(path).data.publicUrl;
}

function pathFromUrl(url: string): string | null {
  const marker = `/storage/v1/object/public/${PRODUCT_BUCKET}/`;
  const i = url.indexOf(marker);
  return i === -1 ? null : decodeURIComponent(url.slice(i + marker.length).split('?')[0]);
}

/** Purani image storage se hatata hai (best-effort; fail ho to koi masla nahi). */
export async function deleteProductImage(url: string | null | undefined) {
  if (!url) return;
  const path = pathFromUrl(url);
  if (!path) return;
  const { error } = await supabase.storage.from(PRODUCT_BUCKET).remove([path]);
  if (error) console.error('Image delete error:', error.message);
}
