# lib/scraper

Parseo y normalización de la respuesta del sistema de notas de UCAT a nuestro modelo de datos (tipos en `../../types/` y `../supabase/types.ts`).

Esta capa es **lógica pura** (input crudo → output normalizado), separada del transporte HTTP — las llamadas de red viven en `supabase/functions/scrape` (Deno).

**No documentar endpoints, flujos de auth ni nada del "cómo se obtiene" aquí ni en commits.** Eso va en `docs/reverse-engineering/` (local, no versionado). Esta capa solo conoce la *forma* de la respuesta, no de dónde sale.

Tests: unit con Vitest, con fixtures de respuestas reales anonimizadas.
