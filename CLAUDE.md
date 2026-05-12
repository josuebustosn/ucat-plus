# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

> Existe un `CLAUDE.md` global del usuario en `C:\Users\Usuario\Desktop\CLAUDE.md` con reglas de trabajo generales (idioma, commits, entorno Windows/PowerShell, flujo GSD, flujo de code review en PRs, tono en GitHub). **No se repiten aquí** — léelo también. Esto es lo específico de **UCAT+**.

## Qué es este proyecto

**UCAT+** (nombre tentativo — ver decisiones pendientes) es una capa de personalización — una webapp completa — por encima del sistema de consulta de notas de la **Universidad Católica del Táchira (UCAT)**, San Cristóbal, Venezuela. El sistema oficial funciona pero tiene UX pésima. UCAT+ usa la misma data y la presenta 100x mejor, con features que el oficial nunca va a tener: calculadora de "qué necesito para pasar", simulador de promedio, comparación entre semestres, análisis con IA del rendimiento, notificaciones, export para redes, etc.

El **núcleo** del producto es una capa de scraping: el usuario provee su cédula (y password si el sistema lo exige), una Edge Function consulta el sistema de UCAT (vía ingeniería inversa de sus endpoints), normaliza la respuesta a JSON, la cachea en Postgres y la app la renderiza. Todo lo demás cuelga de que esa capa sea robusta y resiliente.

Además es la **entrega final de la materia "Herramientas Tecnológicas"** (UCAT, primer año de Marketing). Eso sube la vara del frontend — sobre todo la landing tiene que verse nivel producto real, no proyecto universitario; se presenta en una expo presencial frente al salón y al profesor.

El brief original completo del proyecto está en `docs/PROMPTS.md` (Prompt 1).

## 📝 Registro de prompts (la materia evalúa los prompts — no olvidar)

El profesor evalúa los prompts usados para construir el proyecto. Por eso **cada prompt sustantivo de Josué se persiste, verbatim, en `docs/PROMPTS.md`**, con timestamp y bien formateado.

- Al recibir un prompt nuevo de trabajo (no un "ok" / "dale" / "sí" trivial), agrégalo al final de `docs/PROMPTS.md` como entrada nueva: número correlativo, fecha y hora, y el **texto exacto** del prompt en un bloque de código (preservando saltos de línea, listas, formato). Una línea corta de `**Resultado:**` abajo es bienvenida.
- No edites ni resumas entradas viejas. Solo se agrega.
- Si Josué pega un prompt largo (specs, briefs), va completo, sin recortar.
- Mantenerlo presentable: headers consistentes, separadores `---`, índice arriba si crece.
- *(Más confiable sería un hook `UserPromptSubmit` que lo haga automático; mientras no exista, esta regla aplica — y conviene proponérselo a Josué.)*

## Stack (locked-in)

| Capa | Tecnología |
|---|---|
| Frontend | Next.js 16 (App Router · Turbopack) · React 19 + React Compiler GA · TypeScript strict (+ `noUncheckedIndexedAccess`) · Tailwind CSS v4 · shadcn/ui (estilo `base-nova`, usa Base UI — los "link como botón" se hacen con `buttonVariants()` sobre `<Link>`, no `asChild`) |
| Animación | Lo más SOTA posible — Motion, Three.js, Aceternity UI (copy-paste, **no** dependencia). Es la pieza con la que se gana o se pierde la expo. |
| Charts | Recharts (o Tremor si su API resulta más limpia para el caso) |
| Estado | Zustand (global) · TanStack Query / React Query (fetching de datos del server) |
| DB + Auth | Supabase (Postgres + Auth + RLS habilitado desde el día 1) |
| Backend de scraping | Supabase Edge Functions (Deno/TS). No FastAPI por ahora — si la complejidad lo justifica, se migra. |
| LLM | Gemini 3 Flash Preview (default análisis) · Gemini 3 Flash Lite (extracción/clasificación) · Gemini 3.1 Pro Preview (análisis profundo de rendimiento). Prompt caching para el contexto fijo de UCAT (pensums, reglamento). Verificar los IDs exactos de modelos contra la doc de Google AI al implementar. *(La estructura original del brief decía "Wrapper de Anthropic" en `/lib/llm` — se asume **Gemini** por la sección LLM del brief, que es la más detallada; pendiente de confirmar.)* |
| Hosting | Vercel (frontend) · Supabase (todo lo demás) |

**No usar:** Prisma ni Drizzle (cliente Supabase directo + tipos generados con `supabase gen types`). No Redux (Zustand + React Query cubren todo).

## Comandos

> Scaffold hecho (Next.js 16 · Tailwind v4 · shadcn). Estos comandos ya funcionan. El CLI de Supabase está como devDep → usa `npx supabase ...`. *Pendiente menor: migrar `middleware.ts` → `proxy.ts` (Next 16 renombró la convención; `middleware.ts` aún funciona, solo está deprecado).*

```bash
# Desarrollo
npm run dev              # Next.js dev (Turbopack)
npm run build            # build de producción
npm run start            # servir el build

# Calidad
npm run lint             # ESLint
npm run typecheck        # tsc --noEmit
npm run format           # Prettier

# Tests
npm run test             # Vitest (unit) — watch
npm run test:run         # Vitest una pasada (CI)
npx vitest run path/al/archivo.test.ts       # un archivo
npx vitest run -t "nombre del test"          # un test por nombre
npm run test:e2e         # Playwright (e2e crítico: login, scrape, render del dashboard)
npx playwright test path/al/spec.ts          # un spec e2e

# Supabase (CLI, desde /supabase)
supabase start                                                  # stack local
supabase db reset                                               # recrea la DB local desde migraciones
supabase migration new <nombre>                                 # nueva migración
supabase gen types typescript --local > lib/supabase/types.ts   # regenerar tipos de la DB
supabase functions serve <fn>                                   # Edge Function local
supabase functions deploy <fn>                                  # deploy de una Edge Function
```

## Arquitectura — el panorama

### Flujo central: cédula → notas

```
Usuario (móvil)
  │  cédula [+ password]
  ▼
Next.js (App Router)  ──►  Supabase Edge Function `scrape` (Deno)
  │                          │  ingeniería inversa de los endpoints de UCAT
  │                          │  retries · backoff exponencial · fallback a último éxito
  │                          ▼
  │                        Sistema oficial de UCAT  ──►  respuesta cruda
  │                          │
  │                          ▼  normalización (lib/scraper)
  │                        JSON normalizado
  │                          ▼
  │                        Postgres  (cacheado · cifrado en reposo · RLS por usuario)
  ◄──────────────────────────┘
  TanStack Query  ──►  render (dashboard · materia/[id] · analisis)
```

- **`supabase/functions/scrape`** — lo único que habla con UCAT. Lo más sensible y lo más frágil del sistema (depende de un sistema externo que no controlamos). Diseñar con: retries, backoff exponencial, fallback a la última respuesta exitosa cacheada, y un `status` (`ok` / `stale` / `down`) que la UI muestra. **Nunca persistir las credenciales de UCAT en plano** — solo session tokens cifrados, o re-prompt al usuario cuando expiren.
- **`supabase/functions/llm-analysis`** — análisis con IA del rendimiento (Sprint 4). Prompt caching para el contexto fijo de UCAT (pensums, reglamento).
- **`lib/scraper`** — parseo/normalización de la respuesta de UCAT a nuestro modelo. Lógica compartible, separada del transporte HTTP (que vive en la Edge Function). **No documentar endpoints aquí ni en commits** — eso va en `docs/reverse-engineering/` (no versionado). Esta capa solo conoce la *forma* de la respuesta.
- **`lib/llm`** — wrapper del LLM (Gemini), prompts, caching.
- **`lib/supabase`** — clientes (browser / server / admin-service-role), helpers, tipos generados (`types.ts`).
- **`lib/env.ts`** — env vars tipadas con zod. Nada de `process.env.X` suelto por el código.

### Frontend

- `app/(marketing)/*` — landing pública + auth (login/signup). Aquí va el wow visual (Sprint 5). Server Components por defecto; Client Components solo donde haya interactividad/animación.
- `app/(app)/*` — app autenticada (`dashboard`, `materia/[id]`, `analisis`). Protegida por middleware de Supabase Auth.
- `app/api/*` — Route Handlers de Next; sobre todo como proxy a las Edge Functions cuando convenga (ocultar el endpoint de Supabase, rate limiting de borde, etc.).
- `components/ui` — primitivos de shadcn · `components/landing` — landing · `components/dashboard` — dashboard.

### Seguridad y límites (desde el día 1, no después)

- **RLS estricto** en todas las tablas: cada usuario ve solo sus propias filas. Una tabla con RLS activo y sin policy = nadie ve nada (el default seguro correcto).
- **Cifrado en reposo** de la data sensible (notas) y de cualquier session token de UCAT.
- **Rate limiting por usuario en cada endpoint costoso** (`scrape`, llamadas al LLM): contadores en Postgres + chequeo en la Edge Function / Route Handler. Ventanas y límites definidos en el schema desde Sprint 0.
- **Términos y condiciones** bien definidos para no tener fricción con la universidad. Públicamente **no se explica cómo se obtienen las notas** — ni en el README, ni en la UI, ni en commits. La doc de ingeniería inversa vive en `docs/reverse-engineering/` y **no se versiona**.

## Convenciones del proyecto

- **Spec-driven**: toda feature significativa empieza con un archivo en `docs/specs/` *antes* de tocar código. Decisiones de arquitectura → ADRs en `docs/architecture/`.
- **Idioma**: copy de producto y comentarios de negocio en **español venezolano neutro** ("chamo", no "tío" ni "pibe"; cero argentino, cero español de España). Naming técnico (variables, funciones, tablas, columnas) en **inglés**.
- **Commits convencionales**: `feat:`, `fix:`, `refactor:`, `docs:`, `chore:`, `test:`. Cuerpo en español. (Recordatorio del CLAUDE.md global: commitear solo cuando Josué haya probado que funciona — aplica sobre todo a frontend/UX, donde importa el taste.)
- **TypeScript strict**. Nada de `any` salvo en boundaries documentados (con comentario que explique por qué).
- **Mobile-first**: diseñar para celular primero, desktop después. La mayoría entra desde el teléfono, con conexión no siempre buena.
- **Tests**: Vitest (unit), Playwright (e2e crítico: login, scrape, render del dashboard). Env vars tipadas con zod (o t3-env). *(Si en algún momento se usa el flujo GSD: los tests de la fase verify se escriben uno por uno en archivos Python — ver CLAUDE.md global.)*
- **Demoable siempre**: cada sprint cierra con algo presentable en expo. Si la fecha se adelanta, hay plan B.
- **`WALKTHROUGH.md`** (raíz): journal de memoria del proyecto. Actualizarlo al terminar cada tarea relevante.
- **`comandos.txt`** (raíz): comandos largos para que Josué los corra en su terminal (copiar/pegar ahí es incómodo). Cuando haya que ejecutar algo largo, escribirlo ahí y decirle cuál correr — sin perder la opción de copiarlo del `.txt`.

## Roadmap (alto nivel)

| Sprint | Entrega |
|---|---|
| **0** | Setup repo, Supabase, auth, schema inicial, deploy mínimo a Vercel. → `docs/specs/001-sprint-0-setup.md` |
| 1 | Scrape end-to-end: cédula+password → Edge Function → JSON normalizado → DB → render básico. |
| 2 | UI base bonita: dashboard con cards por materia, gráfico de evolución del promedio, vista detalle. |
| 3 | Features killer sin IA: calculadora "qué necesito para pasar", simulador de promedio con sliders, comparación semestre vs semestre. |
| 4 | Capa de IA: análisis de rendimiento, predictor de riesgo de raspar, recomendaciones personalizadas. Prompt caching del contexto fijo de UCAT. |
| 5 | Landing brutal: hero con input de cédula animado, scroll choreography (Motion + Aceternity), antes/después (oficial vs nuestro), demo embebido con cédula de prueba, créditos del equipo. |
| 6 | Diferenciadores: notificaciones WhatsApp en nueva nota, export a imagen/PDF para redes, comparador anónimo de profes (fase 2), cron de refresco automático. |
| 7 | Polish + expo: empty/error states, performance audit, ensayo, plan B para WiFi caído. |

Visión completa del producto en `docs/specs/000-vision.md`.
