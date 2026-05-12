# WALKTHROUGH — UCAT+

Journal de memoria del proyecto. Se actualiza al terminar cada tarea relevante. Lo más reciente arriba.

---

## 2026-05-12 (tarde) — Sprint 0, parte 1: scaffold + base

Ejecutado todo lo que se puede sin el proyecto Supabase real. **Buildea, typecheckea, lintea y pasa los tests (8/8 unit).**

- **Scaffold:** `create-next-app@latest` → **Next.js 16.2.6** (App Router, Turbopack default) + React 19.2 + React Compiler GA (`reactCompiler: true`) + **Tailwind v4** + ESLint 9 (flat config) + TS strict (+ `noUncheckedIndexedAccess`). CNA rechaza dir no vacío → se scaffoldeó en `scaffold-tmp/` y se movió a la raíz.
- **Deps del stack:** zustand · @tanstack/react-query (+devtools) · motion · recharts · zod · @supabase/supabase-js · @supabase/ssr · server-only. Dev: prettier (+plugin-tailwindcss) · eslint-config-prettier · vitest (+@vitejs/plugin-react, jsdom, testing-library, vite-tsconfig-paths) · @playwright/test · supabase (CLI).
- **shadcn/ui** init (estilo **`base-nova`** — usa **Base UI**, no Radix; "link como botón" = `buttonVariants()` sobre `<Link>`, no `asChild`). Componentes: button, input, card, dialog, dropdown-menu, sonner, skeleton, badge, tabs, label.
- **Env tipado:** `lib/env.ts` (zod) — `clientEnv` (NEXT_PUBLIC_*) y `serverEnv` (service role / claves; lanza si se accede desde el cliente). Trata `KEY=""` como no-seteada.
- **Supabase clients:** `lib/supabase/{client,server,admin}.ts` + `lib/supabase/middleware.ts` (refresh de sesión, patrón oficial @supabase/ssr). `middleware.ts` raíz protege `/dashboard`, `/materia/*`, `/analisis`.
- **Schema:** `supabase/migrations/20260512000000_init.sql` — `profiles`, `scrape_sessions`, `academic_periods`, `courses`, `grades`, `raw_snapshots`, `rate_limits`, `audit_log`. **RLS activado + policy `auth.uid() = user_id` en todas.** Trigger `auth.users insert → profiles`. Función `check_and_increment_rate_limit(...)` (security definer). `supabase init` hecho (`config.toml`). **No aplicada aún** — necesita el proyecto real.
- **Páginas:** landing placeholder (`(marketing)/page.tsx`, hero con gradiente + CTAs), `(marketing)/login`, `(marketing)/signup` (forms con Supabase Auth client-side), `(marketing)/auth/callback` (intercambio de code), `(marketing)/auth/signout`. App autenticada: `(app)/layout.tsx` (header + Salir, protegido por `getUser()`) + `(app)/dashboard/page.tsx` (placeholder).
- **Providers:** `app/providers.tsx` (`QueryClientProvider`). `app/layout.tsx` con Geist (`--font-sans`/`--font-mono`) + `<Toaster />` (sonner) + `lang="es"`.
- **Tooling:** `vitest.config.ts` + `vitest.setup.ts` + `lib/grades.ts` (`currentWeightedAverage`, `requiredScoreToPass` — la lógica de "qué necesito para pasar") + `lib/grades.test.ts` (8 tests ✓). `playwright.config.ts` (+ proyecto `mobile-chrome`) + `e2e/home.spec.ts`. `.prettierrc.json`, `.prettierignore`. `.github/workflows/ci.yml` (lint + typecheck + test:run + build con env dummy).
- **Docs:** ADR `docs/architecture/0001-stack-y-decisiones-base.md`. `.env.local` con placeholders Supabase + `APP_ENCRYPTION_KEY` real (dev — no reusar en prod).
- **Verificado:** `npm run typecheck` ✓ · `npm run lint` ✓ · `npm run test:run` ✓ (8/8) · `npm run build` ✓ (rutas: `/`, `/login`, `/signup` static; `/dashboard`, `/auth/*` dynamic; Proxy/Middleware activo).
- **Commiteado** en `d05d5b7` (bootstrap inicial, 75 archivos). Repo **público**: https://github.com/josuebustosn/ucat-plus (`main` pusheado). `.env.local` gitignoreado ✓ — la `service_role` key no se filtra al repo público.

**TODOs menores:** migrar `middleware.ts` → `proxy.ts` (Next 16); `npm run format` para uniformizar estilo (shadcn genera sin `;`); considerar `resolve.tsconfigPaths: true` en vez del plugin `vite-tsconfig-paths`; añadir `<Database>` a los clientes Supabase tras `gen:types`.

**Falta para cerrar Sprint 0 (requiere a Josué):**
1. Crear el proyecto en Supabase → mandarme `Project URL` + `anon key` + `service_role key`.
2. (Yo) reemplazo placeholders en `.env.local`; `npx supabase link --project-ref <ref>`; `npx supabase db push` (o pegar la migración en el SQL editor del dashboard); `npm run gen:types`.
3. (Josué, dashboard de Supabase → Auth) decidir confirmación de correo on/off, plantillas en español, redirect URLs (apuntando a la URL de Vercel).
4. Crear repo en GitHub (decidir público/privado — recomendado privado) → push.
5. Conectar a Vercel → cargar env vars (`NEXT_PUBLIC_*`, `SUPABASE_SERVICE_ROLE_KEY`, `APP_ENCRYPTION_KEY`, `GEMINI_API_KEY`) → deploy → verificar signup/login/dashboard en prod.
6. Commit del setup de Sprint 0.

**Actualización (fin de sesión, 2026-05-12):** hechos los puntos **1** (proyecto Supabase `kuyuefagjwsocwnzvfac` creado + schema aplicado vía SQL editor — smoke test ✓), **4** (repo público `josuebustosn/ucat-plus`) y **6** (commit `d05d5b7`). El proyecto Supabase está en una org "UCAT+" distinta de la org del MCP conectado ("Piremos Organization"), por eso el MCP no lo ve. Pendiente:
- Josué: re-autenticar el MCP de Supabase para incluir la org "UCAT+" (`/mcp` → supabase → re-auth → seleccionar "UCAT+" → reiniciar). Side-quest, no bloquea.
- `npx supabase login` + `npx supabase link --project-ref kuyuefagjwsocwnzvfac` + `npm run gen:types` → genera `lib/supabase/types.ts` (los clientes Supabase funcionan sin esto por ahora).
- Josué (dashboard Supabase → Authentication): confirmación de correo on/off, plantillas de email en español, redirect URLs (cuando exista la URL de Vercel).
- Conectar el repo a Vercel → cargar env vars (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `APP_ENCRYPTION_KEY`, `GEMINI_API_KEY`) → deploy → verificar signup/login/dashboard en prod.

---

## 2026-05-12 — Init del proyecto

**Qué se hizo** (comando `/init` con el brief del producto — ver `docs/PROMPTS.md` Prompt 1):

- Creado `CLAUDE.md` (contexto destilado para Claude Code), `README.md` (público), `.gitignore`, `.gitattributes`, `.env.example`, `comandos.txt`, este `WALKTHROUGH.md`.
- Creada la estructura de carpetas: `app/(marketing)`, `app/(app)/{dashboard,materia/[id],analisis}`, `app/api`, `components/{ui,landing,dashboard}`, `lib/{supabase,scraper,llm,utils}`, `supabase/{functions,migrations}`, `docs/{specs,architecture,reverse-engineering}`, `types/` (con `.gitkeep` donde está vacío, y READMEs en `docs/specs`, `docs/architecture`, `docs/reverse-engineering`, `lib/scraper`, `lib/llm`, `supabase/functions`).
- Creadas las specs: `docs/specs/000-vision.md` (visión del producto), `docs/specs/001-sprint-0-setup.md` (spec ejecutable de Sprint 0).
- Creado `docs/PROMPTS.md` (registro verbatim de prompts — el profesor los evalúa) y añadida la regla correspondiente a `CLAUDE.md` (Prompt 2).
- `git init` hecho (rama `main`). **Nada commiteado todavía** — esperando que Josué revise y dé OK (regla: commits solo después de probar).
- `docs/reverse-engineering/` está en `.gitignore` (solo se versiona su `README.md`).

**Pendiente — decisiones bloqueantes de Josué antes de Sprint 0** (detalle en `docs/specs/001-sprint-0-setup.md` → "Decisiones bloqueantes"): nombre definitivo, repo público/privado, dominio, paleta/identidad visual, confirmar Gemini como LLM, método de login de UCAT+, licencia. Y completar créditos del equipo en el README.

**Próximo paso:** con las decisiones resueltas → ejecutar Sprint 0 (comandos de scaffold listos en `comandos.txt`).

**Stack (locked-in):** Next.js 15 (App Router) + TS strict + Tailwind v4 + shadcn/ui · Motion / Three.js / Aceternity para animación · Recharts · Zustand + TanStack Query · Supabase (Postgres + Auth + RLS + Edge Functions) · Gemini para IA · Vercel + Supabase para infra. No Prisma/Drizzle, no Redux.

**Tiempo (calibración):** init = unos ~25–30 min de sesión (creación de docs + estructura). Para Sprint 0, estimado ~1–2.5 h activas de Claude + ~30–60 min de Josué (cuentas externas) — recalibrar al cerrarlo.
