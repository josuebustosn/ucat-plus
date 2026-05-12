import "server-only";

import { createClient as createSupabaseClient } from "@supabase/supabase-js";

import { clientEnv, serverEnv } from "@/lib/env";

/**
 * Cliente con la `service_role` key: **BYPASEA RLS**.
 *
 * Solo en el servidor, solo para tareas privilegiadas puntuales (jobs, webhooks,
 * operaciones administrativas). Nunca exponer al cliente ni usar para flujos de usuario
 * normales — para eso está el cliente con `anon` key + RLS (`./server.ts` / `./client.ts`).
 */
export function createAdminClient() {
  return createSupabaseClient(
    clientEnv.NEXT_PUBLIC_SUPABASE_URL,
    serverEnv.SUPABASE_SERVICE_ROLE_KEY,
    {
      auth: { autoRefreshToken: false, persistSession: false },
    },
  );
}
