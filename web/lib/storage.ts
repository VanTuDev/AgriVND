import "server-only";

import { getSupabaseAdmin } from "@/lib/supabase";

export const CONTRIBUTIONS_BUCKET = "contributions";

/** Upload ảnh đóng góp; trả về đường dẫn trong bucket (không phải URL công khai). */
export async function uploadContributionImage(
  path: string,
  file: File
): Promise<string> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.storage
    .from(CONTRIBUTIONS_BUCKET)
    .upload(path, file, {
      contentType: file.type || "image/jpeg",
      upsert: false,
    });
  if (error) throw new Error(`Upload ảnh thất bại: ${error.message}`);
  return path;
}

/** Tạo signed URL xem ảnh (bucket private) — dùng cho admin và trang dataset. */
export async function signedImageUrl(
  path: string,
  expiresInSeconds = 3600
): Promise<string> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.storage
    .from(CONTRIBUTIONS_BUCKET)
    .createSignedUrl(path, expiresInSeconds);
  if (error || !data) throw new Error(`Tạo link ảnh thất bại: ${error?.message}`);
  return data.signedUrl;
}
