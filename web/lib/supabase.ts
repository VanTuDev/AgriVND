import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Server-side Supabase client dùng SECRET key — CHỈ được import trong
// API routes / server components, tuyệt đối không import vào client
// component (key sẽ lộ ra bundle).
// Client-side không cần SDK: mọi thao tác dữ liệu đi qua /api/* của Next.

const globalForSupabase = globalThis as unknown as {
  supabaseAdmin: SupabaseClient | undefined;
};

export function getSupabaseAdmin(): SupabaseClient {
  if (!globalForSupabase.supabaseAdmin) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const secretKey = process.env.SUPABASE_SECRET_KEY;
    if (!url || !secretKey) {
      throw new Error(
        "Thiếu NEXT_PUBLIC_SUPABASE_URL hoặc SUPABASE_SECRET_KEY trong .env"
      );
    }
    globalForSupabase.supabaseAdmin = createClient(url, secretKey, {
      auth: { persistSession: false },
    });
  }
  return globalForSupabase.supabaseAdmin;
}
