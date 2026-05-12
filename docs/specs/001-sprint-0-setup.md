# 001 — Sprint 0: Setup

> Estado: **listo para ejecutar** (pendiente de las decisiones bloqueantes de abajo).
> Última actualización: 2026-05-12.

## Objetivo

Dejar el proyecto parado: repo con la estructura, app Next.js scaffoldeada, Supabase creado y conectado, auth funcional, schema inicial con RLS y rate limiting, y un deploy mínimo en Vercel. Al cerrar Sprint 0 debe poderse abrir la URL de producción, ver una landing placeholder presentable, registrarse con email y quedar logueado — y todo eso versionado en git.

## Demo de cierre

Abrir la URL de Vercel → landing placeholder bonita → "Crear cuenta" con email → confirmar → estoy dentro, veo un `/dashboard` placeholder que dice "aquí van a estar tus notas" + botón de logout. En Supabase: las tablas existen con RLS activo. En git: todo commiteado, CI corriendo lint + typecheck + test en PRs.

## Decisiones bloqueantes (resolver antes de empezar)

| # | Decisión | Por qué bloquea | Recomendación |
|---|---|---|---|
| 1 | **Nombre del producto** | Va en `package.json`, dominio, README, UI, repo. | Mantener **UCAT+** como working name para la expo; evaluar un nombre sin "UCAT" por tema de marca/uni a futuro (ver decisiones pendientes del init). |
| 2 | **Repo público o privado** | Define qué se versiona — el código de `supabase/functions/scrape` revela cómo se obtienen las notas; `docs/reverse-engineering/` no se versiona en ningún caso. | **Privado** durante el desarrollo. Público después, curado, si se quiere portfolio. |
| 3 | **Dominio** | Para el deploy de Vercel y los términos. | Decidir antes de la expo; mientras, `*.vercel.app`. No bloquea el resto de Sprint 0. |
| 4 | **Paleta / identidad visual** | No bloquea el scaffold, pero sí el theme de Tailwind/shadcn y la landing. | Definir antes de Sprint 2. Para Sprint 0 basta un theme neutro. Recomendación: identidad propia, **no** los colores institucionales de la UCAT (refuerza independencia + libertad de diseño). |
| 5 | **LLM = Gemini** | El brief tenía un comentario "Wrapper de Anthropic" en `/lib/llm` que contradice la sección LLM (Gemini 3). | Confirmar **Gemini**. No afecta Sprint 0 (solo se reserva la env var `GEMINI_API_KEY`). |
| 6 | **Método de auth de UCAT+** (distinto del de UCAT) | Define las pantallas de auth y el schema de `profiles`. | **Email + password** vía Supabase Auth para v0 (lo más universal, cero config extra). Google OAuth como add fácil después. Magic link es alternativa válida. |
| 7 | **Licencia** | Archivo `LICENSE` en el repo. | "Todos los derechos reservados" (sin `LICENSE` = eso por defecto) mientras sea privado. No usar una licencia permisiva en un proyecto sensible como este. |

> El scaffold se puede arrancar con working name `ucat-plus` y ajustar después. Ninguna decisión salvo "público/privado" cambia *cómo* se hace el setup, solo nombres.

## Tareas

### 1. Scaffold de Next.js
- `create-next-app` con: TypeScript, App Router, Tailwind, ESLint, import alias `@/*`, **sin** `src/` (el `app/` va en la raíz, como en la estructura del CLAUDE.md). Verificar con context7 los flags exactos y la versión (15.x; usar la última estable si 16 ya salió y juega bien con Tailwind v4 + shadcn).
- ⚠️ `create-next-app .` puede rechazar el directorio por archivos pre-existentes (`CLAUDE.md`, `docs/`, etc.). Plan: scaffoldear en un subdir temporal (`npx create-next-app@15 _scaffold ...`) y mover el contenido a la raíz mergeando, o mover temporalmente nuestros archivos. Manejar al ejecutar.
- Confirmar que quedó en **Tailwind v4** (no v3). Si `create-next-app` trae v3, migrar a v4.
- Activar **TypeScript strict** en `tsconfig.json` (`strict: true`, `noUncheckedIndexedAccess: true`).
- Comandos en `comandos.txt`.

### 2. shadcn/ui
- `npx shadcn@latest init` (verificar el comando actual con context7 — debe soportar Tailwind v4).
- Instalar un set base: `button`, `input`, `card`, `dialog`, `dropdown-menu`, `sonner` (toasts), `skeleton`, `badge`, `tabs`. Más, según se necesiten.

### 3. Estructura de carpetas
Ya creada en el init: `app/(marketing)`, `app/(app)/{dashboard,materia/[id],analisis}`, `app/api`, `components/{ui,landing,dashboard}`, `lib/{supabase,scraper,llm,utils}`, `supabase/{functions,migrations}`, `docs/{specs,architecture,reverse-engineering}`, `types/`. Verificar que `create-next-app` no la pisó; mover lo que haga falta.

### 4. Entorno tipado
- `lib/env.ts` con **zod** validando las env vars (t3-env es opción; zod a pelo alcanza para empezar). Que falle ruidosamente en build si falta algo.
- Variables (ver `.env.example`): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (solo server), `GEMINI_API_KEY` (reservada, sin uso aún), `APP_ENCRYPTION_KEY` (para cifrar notas/tokens — generar con `openssl rand -base64 32`).

### 5. Tooling de calidad
- Prettier + `eslint-config-prettier`. Scripts `lint`, `typecheck` (`tsc --noEmit`), `format`.
- (Opcional) Husky + lint-staged para pre-commit.

### 6. Tests
- **Vitest**: config + un test trivial que pase (en `lib/utils` o similar). Scripts `test`, `test:run`.
- **Playwright**: `npx playwright install`, config, un e2e trivial (la home carga y muestra el título). Script `test:e2e`.
- Ambos deben correr en CI.

### 7. Supabase — proyecto y CLI
- Crear el proyecto en el dashboard de Supabase (manual). Anotar `Project URL`, `anon key`, `service_role key`. Región: la más cercana a Venezuela (East US / São Paulo — medir cuál da menos latencia).
- `supabase init` dentro de `/supabase`. `supabase login`. `supabase link --project-ref <ref>`.
- (Recomendado) `supabase start` para stack local.

### 8. Schema inicial — migración `0001_init`
Tablas (nombres en inglés, **RLS activo en todas desde el `CREATE`**, con sus policies en la misma migración):

- **`profiles`** — `id uuid PK references auth.users on delete cascade`, `email text`, `full_name text`, `created_at timestamptz default now()`, `updated_at timestamptz`. (Si UCAT requiere password como credencial, *no* va aquí en plano — ver Sprint 1; si solo pide cédula para consultar y no es secreto, evaluar.) RLS: el usuario lee/edita solo su fila. Trigger `on auth.users insert` → crea `profiles`.
- **`scrape_sessions`** — `id uuid PK`, `user_id uuid references profiles`, `status text` (`ok` | `stale` | `error` | `running`), `last_success_at timestamptz`, `last_attempt_at timestamptz`, `error_detail text`, `source_hash text` (para detectar cambios en la respuesta de UCAT). RLS por `user_id`.
- **`academic_periods`** — `id`, `user_id`, `code text` (ej. "2025-1"), `label text`, `gpa numeric`, `is_current boolean`. RLS por `user_id`.
- **`courses`** — `id`, `user_id`, `period_id references academic_periods`, `external_code text`, `name text`, `credits int`, `professor text`, `final_grade numeric`, `status text` (`in_progress` | `passed` | `failed`). RLS por `user_id`.
- **`grades`** — `id`, `user_id`, `course_id references courses`, `label text` (ej. "Parcial 1"), `weight numeric` (peso %), `score numeric`, `max_score numeric default 20`, `graded_at timestamptz`, `is_final boolean`. RLS por `user_id`.
- **`raw_snapshots`** — `id`, `user_id`, `scrape_session_id`, `payload jsonb` (la respuesta normalizada completa, **cifrada**), `created_at`. Para fallback a último éxito y auditoría. RLS por `user_id`.
- **`rate_limits`** — `id`, `user_id`, `endpoint text` (`scrape` | `llm`), `window_start timestamptz`, `count int`. Alternativa más limpia: una función `check_rate_limit(user, endpoint, limit, window)` que haga un upsert atómico y devuelva bool. Límites iniciales tentativos: `scrape` 10/hora/usuario, `llm` 20/día/usuario — ajustables.
- **`audit_log`** (opcional) — eventos sensibles (scrape ejecutado, análisis pedido). RLS: solo el dueño, o solo service role.

Notas de schema:
- **Cifrado en reposo**: usar Vault / `pgsodium` de Supabase para columnas sensibles si el plan lo permite; si no, cifrar en la app antes de insertar con `APP_ENCRYPTION_KEY`. Decidir el approach en esta migración.
- `updated_at` triggers donde aplique.
- Índices: `(user_id)` en todas; `(user_id, period_id)` en `courses`; `(user_id, course_id)` en `grades`.
- Activar RLS (`alter table ... enable row level security`) **y** escribir las policies (`select/insert/update/delete using (auth.uid() = user_id)`) en la misma migración. Una tabla con RLS activo y sin policy = nadie ve nada, que es el default seguro correcto.

### 9. Supabase Auth
- Habilitar **email/password** (decisión #6). Plantillas de correo en español. URL de redirect para confirmación apuntando a Vercel.
- `middleware.ts` con `@supabase/ssr` para refrescar la sesión y proteger `app/(app)/*`.
- Páginas: `app/(marketing)/login`, `.../signup`, `.../auth/callback`. UI con shadcn — decentes, no la versión final.

### 10. Clientes Supabase
- `lib/supabase/client.ts` (browser), `lib/supabase/server.ts` (server components / route handlers, con `cookies()`), `lib/supabase/admin.ts` (service role, solo server, para tareas privilegiadas).
- `supabase gen types typescript --local > lib/supabase/types.ts`. Script npm para regenerar.

### 11. Páginas placeholder
- `app/(marketing)/page.tsx` — landing placeholder pero **presentable**: hero simple con el nombre, una línea de pitch, CTA a signup. Que no dé pena si alguien la ve.
- `app/(app)/dashboard/page.tsx` — placeholder autenticado: "Hola, {nombre}. Aquí van a estar tus notas." + botón de logout.

### 12. Deploy a Vercel
- Conectar el repo a Vercel. Framework preset: Next.js.
- Cargar las env vars en Vercel (Production + Preview): las `NEXT_PUBLIC_*`, `SUPABASE_SERVICE_ROLE_KEY`, `APP_ENCRYPTION_KEY`, `GEMINI_API_KEY`.
- Deploy. Verificar que la landing y el flujo de signup funcionan en producción.
- (Recomendado) instalar el Vercel CLI: `npm i -g vercel`, luego `vercel link` y `vercel env pull .env.local` para tener las env locales sincronizadas.
- (Opcional) considerar `vercel.ts` con `@vercel/config` (config tipada en TypeScript) en vez de `vercel.json`.

### 13. CI
- GitHub Actions: en cada PR a la rama principal, correr `npm ci && npm run lint && npm run typecheck && npm run test:run`. (e2e en CI: opcional en Sprint 0, sí o sí más adelante.)

### 14. Docs
- `WALKTHROUGH.md`: entrada de cierre de Sprint 0 con qué quedó hecho.
- `docs/architecture/0001-stack-y-decisiones-base.md`: ADR registrando el stack locked-in y el por qué (sirve para la expo y para onboarding).
- Actualizar la sección "Comandos" de `CLAUDE.md` con los comandos reales (ya existe `package.json`).
- Actualizar `docs/specs/README.md` (índice de specs).

## Definición de "hecho" (Sprint 0)

- [ ] `npm run dev` levanta la app sin errores.
- [ ] `npm run build && npm run start` funciona.
- [ ] `npm run lint`, `npm run typecheck`, `npm run test:run` pasan.
- [ ] App scaffoldeada con Tailwind v4 + shadcn, estructura de carpetas en su lugar, TS strict.
- [ ] `lib/env.ts` valida las env vars con zod.
- [ ] Proyecto Supabase creado y linkeado; migración `0001_init` aplicada; **RLS activo y con policies en todas las tablas**; tipos generados en `lib/supabase/types.ts`.
- [ ] Auth email/password funciona local y en prod; `app/(app)/*` protegida por middleware.
- [ ] Deploy en Vercel funcionando; env vars cargadas; signup → login → dashboard placeholder OK en producción.
- [ ] CI verde en PRs (lint + typecheck + test).
- [ ] `WALKTHROUGH.md` y el ADR del stack escritos. `CLAUDE.md` con comandos reales.
- [ ] Todo commiteado (commits convencionales).

## Estimación

*Calibrado contra el histórico de Josué con Claude Code (`velocity.py --cross-project`: 90 sesiones / 882 commits). No hay un bucket "scaffold/setup" puro; los análogos más cercanos son **ops** (P50 33 min activos, P90 2h13min, wall P50 1h11min) y **coding** (P50 58 min, P90 2h34min). Sprint 0 es esencialmente ops + coding (scaffolding, configs, migración con RLS, clientes, middleware, páginas placeholder, CI).*

- **Tiempo activo de Claude Code** (los tool calls del setup): **~1–2.5 h netas**.
- **Tiempo activo de Josué** (crear el proyecto en Supabase, crear el repo en GitHub, conectar Vercel, completar `.env.local`, probar en producción, dar OK): **~30–60 min**, no paralelizable con lo de Claude (son cuentas externas).
- **Wall-clock**, si se hace de corrido: **una tarde**.
- Bloqueado hasta resolver las decisiones bloqueantes — sobre todo #2 (público/privado) y, de preferencia, #1 (nombre).
- *Recalibrar al cerrar el sprint: anotar el tiempo real en `WALKTHROUGH.md`.*

## Fuera de alcance de Sprint 0 (a propósito)

- El scrape real (Sprint 1).
- Cualquier UI bonita de verdad (Sprint 2).
- Cualquier llamada al LLM (Sprint 4).
- La landing brutal (Sprint 5).
