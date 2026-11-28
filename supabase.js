import { createClient } from "@supabase/supabase-js";

/**
 * Supabase configuration.
 *
 * The app must be able to start with NO configuration at all, because the
 * offline measurement feature works entirely on the device. If the two
 * environment variables below are missing, we do not call createClient()
 * (it throws and would crash the whole app on load) — we simply leave
 * `supabase` as null and let the UI keep working offline.
 *
 * Only the ANON (public) key belongs here. Never put a service_role key in
 * a Vite app: everything prefixed with VITE_ is compiled into the public
 * JavaScript bundle and is readable by anyone who opens the site.
 */

const rawUrl = import.meta.env.VITE_SUPABASE_URL;
const rawKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Trim and treat empty strings as "not set".
const supabaseUrl = typeof rawUrl === "string" ? rawUrl.trim() : "";
const supabaseKey = typeof rawKey === "string" ? rawKey.trim() : "";

/** True only when both values are present and look usable. */
export const isSupabaseConfigured = Boolean(
  supabaseUrl && supabaseKey && /^https?:\/\//i.test(supabaseUrl)
);

/**
 * The Supabase client, or null when the app has not been configured yet.
 * Always check `isSupabaseConfigured` (or `supabase === null`) before use.
 */
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

/**
 * Human-readable reason the cloud features are unavailable, for display in
 * the UI. Returns null when everything is configured correctly.
 */
export function getSupabaseConfigMessage() {
  if (isSupabaseConfigured) return null;

  const missing = [];
  if (!supabaseUrl) missing.push("VITE_SUPABASE_URL");
  if (!supabaseKey) missing.push("VITE_SUPABASE_ANON_KEY");

  if (missing.length === 0) {
    return "Supabase URL is not a valid http(s) address. Check VITE_SUPABASE_URL.";
  }

  return `Cloud sync is off — missing ${missing.join(" and ")}. Measurements are still saved on this device.`;
}
