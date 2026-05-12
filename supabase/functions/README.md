# supabase/functions

Edge Functions (Deno/TS) — el backend del producto.

- **`scrape`** — consulta el sistema de notas de UCAT, normaliza la respuesta (usando `lib/scraper`), cachea en Postgres. El corazón del producto: retries, backoff exponencial, fallback a la última respuesta exitosa cacheada, `status` (`ok` / `stale` / `down`) visible en la UI. Nunca persiste credenciales de UCAT en plano. (Sprint 1.)
- **`llm-analysis`** — análisis con IA del rendimiento académico, con prompt caching del contexto fijo de UCAT. (Sprint 4.)

Cada función chequea rate limit por usuario antes de hacer trabajo costoso. Local: `supabase functions serve <fn>`. Deploy: `supabase functions deploy <fn>`. Secrets: `supabase secrets set ...` (no van en el repo).
