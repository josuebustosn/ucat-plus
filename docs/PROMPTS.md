# Registro de prompts — UCAT+

> Registro cronológico y **verbatim** de los prompts dados a Claude Code durante la construcción de UCAT+. Se mantiene como parte de la entrega de la materia *Herramientas Tecnológicas* (UCAT, Marketing) — el profesor evalúa los prompts usados para construir el proyecto.
>
> **Regla** (también en `../CLAUDE.md` → "📝 Registro de prompts"): cada prompt sustantivo de trabajo se agrega aquí como entrada nueva, con timestamp y el texto exacto en un bloque de código. No se editan ni resumen entradas viejas; solo se agrega. Los mensajes triviales de confirmación ("ok", "dale", "sí") no hace falta registrarlos.

---

## Prompt 1 — 2026-05-12 · ~13:35 (hora de Venezuela, UTC−4) · comando `/init`

Brief inicial del proyecto, dado como argumento del comando `/init`:

```
Vamos a hacer una capa de personalización (pagina web completa) que sirva para nutrir la capacidad y la experiencia de todos los estudiantes de la católica (UCAT), basicamente la construcción sería por sobre scrappear mediante ingenieria inversa los endpoints de la obtención de notas mediante número de cedula, y a partir de ahí construiremos features increíbles.

## Contexto del producto

Nombre tentativo: [DEFINIR]. Target: estudiantes de UCAT (Universidad Católica del Táchira, San Cristóbal, Venezuela). El sistema oficial de consulta de notas de UCAT es funcional pero pésima UX. Vamos a construir una capa moderna por encima: misma data, experiencia 100x mejor, más features que el oficial nunca tendrá.

Este proyecto es además la entrega final de la materia "Herramientas Tecnológicas" (UCAT, primer año de Marketing), así que el frontend debe ser visualmente impactante — landing nivel producto real, no proyecto universitario. La expo es frente al salón y el profesor.

## Stack locked-in

- **Frontend**: Next.js 15 (App Router) + TypeScript + Tailwind v4 + shadcn/ui
- **Animaciones**: LO MAS SOTA POSIBLE, DEBE SER LA MEJOR PAGINA QUE HAYAN VISTO CUALQUIERA DE LOS STAKEHOLDERS (TODA LA UNIVERSIDAD). Algunas propuestas (no bloqueantes): Motion / Three.js + Aceternity UI (copy-paste, no dependencia)
- **Charts**: Recharts (o Tremor si la API es más limpia para los casos de uso)
- **State**: Zustand para state global, React Query (TanStack Query) para data fetching server
- **DB + Auth**: Supabase (Postgres + Auth + RLS habilitado desde el día 1)
- **Backend para scraping**: Supabase Edge Functions (Deno/TS). No FastAPI por ahora — si después se justifica por complejidad, se migra.
- **LLM**: Gemini 3 Flash Preview vía API como modelo default para análisis. 3 Flash Lite para tareas de extracción/clasificación. 3.1 Pro Preview reservado para análisis profundo de rendimiento académico. Aprovechar prompt caching para el contexto fijo de UCAT (pensums, reglamento).
- **Hosting**: Vercel para frontend, Supabase para todo lo demás.

## Principios de arquitectura

1. **Spec-driven development**: antes de codear un feature, hay spec. Todas las specs viven en `docs/specs/`.
2. **El scrape es el corazón**: el resto del producto depende de que la capa de scraping sea robusta, cacheada, y resiliente a caídas del sistema oficial de UCAT. Diseñar con retries, backoff exponencial, fallback a última respuesta exitosa, y status indicators en UI.
3. **Privacidad first**: las credenciales de UCAT del usuario NUNCA se persisten en plano. Solo session tokens cifrados o re-prompt cuando expiran. Las notas almacenadas son data sensible: encriptación en reposo, RLS estricto (cada user solo ve sus propias notas)
4. **Mobile-first**: la mayoría de usuarios va a abrirlo desde el celular. Diseñar mobile primero, desktop después.
5. **Rate limiting desde el día 1**: por usuario, en cada endpoint costoso (scrape, llamadas a Claude). RLS + contadores en Postgres.
6. **Todo demoable**: cada sprint termina con algo que se puede mostrar en una expo. Si la fecha se adelanta, siempre hay algo presentable.
7. **Condiciones y terminos**: Bien definidos para no caer en problemas con la uni (no explicaremos como obtenemos las notas)

## Roadmap por sprints (alto nivel)

- **Sprint 0**: Setup repo, Supabase, auth, schema inicial, deploy mínimo a Vercel.
- **Sprint 1**: Scrape funcional end-to-end. Cédula+password → Edge Function → JSON normalizado → DB → renderizado básico.
- **Sprint 2**: UI base bonita. Dashboard con cards por materia, gráfico de evolución de promedio, vista detalle.
- **Sprint 3**: Features killer sin IA. Calculadora "qué necesito para pasar", simulador de promedio con sliders, comparación semestre vs semestre.
- **Sprint 4**: Capa de IA. Análisis de rendimiento, predictor de riesgo de raspar, recomendaciones personalizadas. Prompt caching para contexto fijo de UCAT.
- **Sprint 5**: Landing brutal. Hero con cédula input animado, scroll choreography (Motion + Aceternity), sección antes/después (oficial vs nuestro), demo embebido con cédula de prueba, footer con créditos del equipo.
- **Sprint 6**: Diferenciadores priorizables. Notificaciones WhatsApp en nueva nota, export a imagen para Instagram o PDF, comparador anónimo de profes (fase 2), cron de refresco automático.
- **Sprint 7**: Polish + preparación de expo. Empty/error states, performance audit, ensayo, plan B para WiFi caído.

## Estructura inicial deseada
/app                    # Next.js App Router
/(marketing)          # Landing pública
/(app)                # App autenticada
/dashboard
/materia/[id]
/analisis
/api                  # API routes (proxy a Edge Functions cuando aplique)
/components
/ui                   # shadcn primitives
/landing              # Componentes específicos de landing
/dashboard
/lib
/supabase             # Cliente, helpers, types generados
/scraper              # Lógica de parseo de la respuesta de UCAT
/llm                  # Wrapper de Anthropic, prompts, caching
/utils
/supabase
/functions            # Edge Functions (scrape, llm-analysis)
/migrations
/docs
/specs                # Specs por feature
/architecture         # Decisiones de arquitectura (ADRs)
/reverse-engineering  # Documentación de los endpoints de UCAT
/types                  # Tipos compartidos

## Reglas de trabajo

- Spanish para todo el copy y comentarios de negocio. English para naming técnico (variables, funciones, tablas).
- Modo de español: venezolano. Cero argentino, cero español de España. "Chamo", no "tío" ni "pibe".
- Commits convencionales (feat:, fix:, refactor:, docs:, chore:).
- Cada feature significativa empieza con un archivo en `docs/specs/` antes de tocar código.
- Tests: Vitest para unit, Playwright para e2e crítico (login, scrape, dashboard render).
- TypeScript strict mode. No `any` salvo en boundaries documentados.
- Variables de entorno tipadas con t3-env o zod.

## Lo que NO queremos

- No instalar Prisma ni Drizzle por ahora — usamos el cliente de Supabase directo + tipos generados con `supabase gen types`.
- No meter Redux. Zustand y React Query cubren todo.

## Outputs esperados de este /init

1. `CLAUDE.md` con todo este contexto destilado para que tú (Claude Code) lo tengas siempre presente.
2. `README.md` profesional para el repo público.
3. Estructura de carpetas inicial creada.
4. `docs/specs/000-vision.md` con la visión del producto.
5. `docs/specs/001-sprint-0-setup.md` con el spec detallado del primer sprint, listo para ejecutar.
6. Lista de decisiones pendientes que necesito tomar antes de arrancar Sprint 0 (nombre del producto, dominio, paleta de colores, etc.).
```

**Resultado:** se crearon `CLAUDE.md`, `README.md`, la estructura de carpetas, `docs/specs/000-vision.md`, `docs/specs/001-sprint-0-setup.md`, `docs/specs/README.md`, `docs/architecture/README.md`, READMEs en `lib/scraper`, `lib/llm` y `supabase/functions`, `.gitignore`, `.gitattributes`, `.env.example`, `WALKTHROUGH.md`, `comandos.txt`, este `docs/PROMPTS.md`; se hizo `git init` (rama `main`, sin commits aún); y se le presentó a Josué la lista de decisiones pendientes antes de Sprint 0.

---

## Prompt 2 — 2026-05-12 · ~14:00 (hora de Venezuela, UTC−4)

```
Ah y por ultimo, añade una regla al claude.md de que debe persistir los prompts (incluido el primero que te acabo de dar) en algun documento permanente, pues el profesor evaluará los prompts y deben guardarse bien bonitos (con  timestamps etc)
```

**Resultado:** se agregó la sección "📝 Registro de prompts" a `CLAUDE.md` y se creó este archivo (`docs/PROMPTS.md`), sembrado con los prompts 1 y 2. Se le propuso a Josué montar además un hook `UserPromptSubmit` para que el registro sea automático y no dependa de que Claude se acuerde.

---

## Prompt 3 — 2026-05-12 · ~14:10 (hora de Venezuela, UTC−4)

```
Listo empecemos que necesitas de mi? ya tengo algo de documentacion acerca de los endpoints a scrappear. Responde sin pensar tanto, para empezar a ejecutar, ya tenemos buena documentacion/planificación
```

**Resultado:** se ejecutó **Sprint 0 (parte 1)** — scaffold Next.js 16 + Tailwind v4 + shadcn, deps del stack, env tipado (`lib/env.ts`), clientes Supabase + middleware, schema `supabase/migrations/20260512000000_init.sql` (RLS en todas las tablas), páginas placeholder (landing + login + signup + dashboard), tooling de tests (Vitest + Playwright), CI, ADR del stack. Todo buildea/typecheckea/lintea y pasa los 8 tests unit. Se le pidió a Josué: crear el proyecto Supabase y mandar las 3 claves, decidir repo público/privado, y dejar la doc de endpoints en `docs/reverse-engineering/`. Detalle completo en `WALKTHROUGH.md`.

---
