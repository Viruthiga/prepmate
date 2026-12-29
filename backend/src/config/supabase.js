import { createClient } from "@supabase/supabase-js";
import { env } from "./env.js";

const clientOptions = {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
    detectSessionInUrl: false,
  },
};

/**
 * Trusted backend-only client using the Supabase secret/service role key.
 * NEVER expose this client's key or pass untrusted user IDs into queries.
 * Always verify permissions independently in Express middleware first.
 */
export const supabaseAdmin = createClient(env.SUPABASE_URL, env.SUPABASE_SECRET_KEY, clientOptions);

/**
 * Public publishable-key client (e.g., for auth sign-in, sign-up, password reset emails).
 */
export const supabasePublic = createClient(
  env.SUPABASE_URL,
  env.SUPABASE_PUBLISHABLE_KEY,
  clientOptions,
);

/**
 * Creates a user-scoped Supabase client that respects RLS for the verified access token.
 */
export function createUserSupabaseClient(accessToken) {
  return createClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, {
    ...clientOptions,
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });
}
