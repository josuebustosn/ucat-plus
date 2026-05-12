# ADR 0001 — Stack base y decisiones de arranque

- **Estado:** aceptado
- **Fecha:** 2026-05-12
- **Contexto:** init del proyecto + Sprint 0.

## Decisión

El stack de UCAT+ queda fijado así:

| Capa | Elección | Por qué |
|---|---|---|
| Framework | **Next.js 16** (App Router) | El SOTA para apps React full-stack: RSC, streaming, Route Handlers, deploy cero-config en Vercel. `create-next-app@latest` ya entrega la 16.2.6 estable (el brief decía "15"; 16 es la actual y compatible). Trae **React 19** y el **React Compiler GA** activado (`reactCompiler: true`) — auto-memoización, menos `useMemo`/`useCallback` a mano. |
| Lenguaje | **TypeScript strict** (+ `noUncheckedIndexedAccess`) | Menos bugs en boundaries; los tipos generados de Supabase encajan bien. |
| Estilos | **Tailwind CSS v4** | v4 es CSS-first (`@import "tailwindcss"`, `@theme`), sin `tailwind.config.js`. Más rápido, mejor DX. |
| Componentes | **shadcn/ui** | No es una dependencia: copia el código a `components/ui`, lo dueñas tú. Ideal para personalizar fuerte (la landing tiene que impactar). |
| Animación | **Motion** + **Three.js** + **Aceternity UI** (copy-paste) | Lo más SOTA para la landing; Aceternity también es copy-paste, sin dependencia. |
| Charts | **Recharts** | Declarativo, suficiente para evolución del promedio y comparativas. (Tremor como alternativa si su API resulta más limpia.) |
| Estado | **Zustand** (global) + **TanStack Query** (datos del server) | Cubren todo sin el peso de Redux. React Query maneja cache, reintentos y estados de carga/error del scrape. |
| DB + Auth | **Supabase** (Postgres + Auth + RLS) | Postgres real, auth lista, RLS desde el día 1 (cada usuario solo ve sus notas), Edge Functions para el backend. Sin Prisma/Drizzle: cliente directo + tipos generados (`supabase gen types`). |
| Backend de scraping | **Supabase Edge Functions** (Deno/TS) | Cerca de la DB, mismo proveedor, suficiente para el scrape y el análisis con IA. FastAPI descartado por ahora; se migraría solo si la complejidad lo pide. |
| LLM | **Google Gemini** (3 Flash / 3 Flash Lite / 3.1 Pro) | Costo y latencia muy buenos para análisis de notas; prompt caching para el contexto fijo de UCAT. (El brief tenía un comentario "Anthropic" en `/lib/llm` — se interpreta como obsoleto; pendiente confirmar con el equipo.) |
| Hosting | **Vercel** (frontend) + **Supabase** (resto) | Integración nativa Next ↔ Vercel; Supabase aloja DB, auth y functions. |
| Tests | **Vitest** (unit) + **Playwright** (e2e crítico) | Vitest = rápido, Vite-native; Playwright para login/scrape/dashboard, con un proyecto mobile (somos mobile-first). |
| Env vars | **zod** en `lib/env.ts` | Validación al arranque/build; nada de `process.env.X` suelto por el código. |

## Consecuencias

- Todo el equipo (y Claude Code) trabaja sobre este stack; un cambio se registra como un ADR nuevo que supersede este.
- Riesgo asumido: dependemos de un endpoint no documentado de UCAT — mitigado con la capa de scraping resiliente (ver `docs/specs/000-vision.md` § Riesgos).
- Riesgo asumido: usamos varios modelos *preview* de Gemini (pueden cambiar/deprecarse) — mitigado manteniendo los IDs en un solo lugar (`lib/llm`) y verificándolos contra la doc de Google.

## Alternativas consideradas (y descartadas, por ahora)

- **Remix / SvelteKit / Astro** en vez de Next → Next + Vercel es el camino con menos fricción y el más conocido por el equipo.
- **FastAPI** para el scraping → más potente, pero suma un runtime/deploy aparte; las Edge Functions alcanzan para v1.
- **Prisma / Drizzle** → innecesario con el cliente de Supabase + tipos generados.
- **Redux / Jotai** → Zustand + React Query cubren el caso.
- **Claude (Anthropic)** como LLM → válido (Haiku 4.5 / Sonnet 4.6), pero el brief eligió Gemini por costo/latencia.
