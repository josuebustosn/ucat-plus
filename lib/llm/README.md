# lib/llm

Wrapper del LLM (Gemini), prompts y caching.

- **Modelos:** `gemini-3-flash-preview` (default, análisis) · `gemini-3-flash-lite` (extracción/clasificación) · `gemini-3.1-pro-preview` (análisis profundo de rendimiento). Verificar los IDs exactos contra la doc de Google AI al implementar.
- **Prompt caching** del contexto fijo de UCAT (pensums por carrera, reglamento académico) — ese prefijo se cachea para que cada llamada sea barata. El contexto fijo vive en `context/` (o una tabla `ucat_knowledge` — decisión de Sprint 4).
- **Rate limiting por usuario** (contadores en Postgres) antes de cada llamada — ver el schema.
- **Decisión pendiente (Sprint 4):** si las llamadas corren en una Edge Function de Supabase (Deno) o en un Route Handler de Vercel, y si se usa el SDK de Google directo o el Vercel AI SDK + AI Gateway.
- *(El comentario "Wrapper de Anthropic" de la estructura original del brief se asume obsoleto — es Gemini. Pendiente de que Josué lo confirme.)*

Sprint 4 — sin uso todavía. `GEMINI_API_KEY` ya está reservada en el env.
