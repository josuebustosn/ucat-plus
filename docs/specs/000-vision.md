# 000 — Visión del producto

> Documento vivo. Última actualización: 2026-05-12 (init).
> El brief original que dio origen al proyecto está en `../PROMPTS.md` (Prompt 1).

## El problema

UCAT tiene un sistema oficial para consultar notas. Funciona — la data está ahí — pero la experiencia es mala: lenta, poco clara, nada amigable en el teléfono (que es donde el 90% de los estudiantes la abre), sin contexto y sin herramientas. Ver "8.4 en Cálculo" no te dice si vas bien, qué te falta, ni qué necesitas en el final. El estudiante hace las cuentas a mano en una calculadora.

## La solución

**UCAT+**: una capa moderna construida por encima. Misma data, experiencia 100x mejor, y features que el sistema oficial nunca va a tener.

El estudiante entra, da su cédula (y password si el sistema lo pide), y en segundos ve:

- Un dashboard limpio y rápido, mobile-first.
- Su promedio, su progreso, su evolución semestre a semestre.
- Por cada materia: las evaluaciones, lo que pesa cada una, lo que falta.
- Herramientas: "¿qué necesito para pasar?", simulador de promedio con sliders, comparación entre semestres.
- Análisis con IA: lectura de su rendimiento, alerta temprana si va en riesgo de raspar, recomendaciones concretas.
- Compartir: export a imagen para Instagram, a PDF.
- Avisos: notificación por WhatsApp cuando sale una nota nueva.

Y todo se ve increíble — porque parte del punto es ese.

## A quién le sirve

Estudiantes de la **Universidad Católica del Táchira** (San Cristóbal, Venezuela). La mayoría entra desde el celular, con conexión no siempre buena, queriendo una respuesta rápida a "¿cómo voy?". Diseñamos para ese usuario primero; desktop después.

## Por qué nosotros / por qué ahora

- El sistema oficial no va a mejorar — y aunque mejorara, no va a meter un simulador de promedio ni análisis con IA.
- La data ya existe y es consultable; la oportunidad es la *experiencia* sobre ella, no la data en sí.
- Las herramientas para construir algo de nivel producto (Next.js, Supabase, LLMs baratos por API) están al alcance de un equipo chico.

## Visión a un año

UCAT+ es la forma en que los estudiantes de la UCAT ven sus notas. No "una alternativa" — *la* forma. Entras al principio del semestre para ver tu carga, durante para ver cómo vas, en finales para planear, y al cerrar para celebrar (o llorar) con un screenshot bonito. Tiene una capa comunitaria acotada: comparador anónimo de profes, datos agregados y anonimizados ("el promedio de Cálculo I este semestre fue X"). Es gratis para estudiantes. Es respetuoso con la universidad — no la ataca, la complementa.

## Features, por capas de prioridad

### Tabla stakes (sin esto no hay producto) — Sprints 1–2
- Login a UCAT+ (Supabase Auth).
- Scrape: cédula [+ password] → notas normalizadas → DB. Robusto, cacheado, resiliente.
- Dashboard: cards por materia, promedio, gráfico de evolución.
- Vista detalle por materia.
- Estados de carga / vacío / error decentes.

### Killer sin IA — Sprint 3
- Calculadora "qué necesito para pasar" (dada la nota mínima y lo que falta evaluar).
- Simulador de promedio con sliders (qué pasa si saco X en lo que queda).
- Comparación semestre vs semestre.

### Capa de IA — Sprint 4
- Análisis de rendimiento (lenguaje natural, accionable).
- Predictor de riesgo de raspar (señal temprana).
- Recomendaciones personalizadas.
- Prompt caching del contexto fijo de UCAT (pensums por carrera, reglamento académico) para que cada llamada sea barata. Ese contexto fijo vive en el repo (`lib/llm/context/` o una tabla `ucat_knowledge` — decisión de Sprint 4) y se carga como prefijo cacheado.

### Diferenciadores — Sprint 6+
- Notificaciones WhatsApp en nueva nota.
- Export a imagen (Instagram) y PDF.
- Comparador anónimo de profesores (fase 2 — cuidado con privacidad y con la uni).
- Cron de refresco automático de notas.
- Datos agregados anonimizados (promedios por materia, etc.).

### Landing — Sprint 5
No es una feature del producto, es la cara. Hero con input de cédula animado, scroll choreography (Motion + Aceternity), sección antes/después (sistema oficial vs UCAT+), demo embebido con una cédula de prueba, footer con créditos del equipo. Nivel producto real. Es lo que se proyecta en la expo y de lo que depende buena parte de la nota.

## Principios de producto

1. **Spec-driven** — antes de codear, hay spec (en `docs/specs/`).
2. **El scrape es el corazón** — todo cuelga de que esa capa sea robusta, cacheada y resiliente a caídas del sistema oficial. Retries, backoff exponencial, fallback a último éxito, status visible en la UI.
3. **Privacidad primero** — credenciales de UCAT nunca en plano; notas cifradas en reposo; RLS estricto (cada quien ve solo lo suyo).
4. **Mobile-first** — celular primero, desktop después.
5. **Rate limiting desde el día 1** — por usuario, en cada endpoint costoso (scrape, LLM). RLS + contadores en Postgres.
6. **Todo demoable** — cada sprint cierra con algo presentable. Si la expo se adelanta, hay plan.
7. **Términos y condiciones bien definidos** — para no tener fricción con la universidad. Públicamente *no se explica cómo se obtienen las notas*.

## Modelo (no) de negocio

Gratis para estudiantes. Sin monetización por ahora. El costo de operación (LLM, Supabase, Vercel) se cubre con free tiers / costo personal mientras el uso sea bajo. Si escala, hay que pensar en costos de LLM y de infra — pero ese es un problema bueno de tener, y futuro. **No** se contempla cobrar a estudiantes ni meter publicidad.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| Fricción legal con la UCAT | Términos claros, no divulgar el mecanismo, ser un complemento respetuoso, no abusar de sus sistemas (rate limiting propio), nada de re-publicar data de terceros sin anonimizar. |
| El sistema oficial cambia / cae | Capa de scraping resiliente: fallback a la última respuesta cacheada, status visible, parseo tolerante, alertas si el parseo empieza a fallar. |
| Costo de LLM a escala | Modelos baratos (Flash / Flash Lite) para lo común, Pro solo para análisis profundo. Prompt caching del contexto fijo. Rate limiting por usuario. Cache de análisis. |
| Privacidad / fuga de notas | Cifrado en reposo, RLS auditado, mínimos privilegios, no loguear data sensible, revisar políticas antes de cada feature que toque data agregada. |
| Dependemos de un endpoint no documentado | Tratarlo como API frágil: tests de contrato sobre el parseo, fixtures reales anonimizadas, doc interna (no versionada) de cómo funciona. |

## Métricas de éxito

- **Para la expo (corto plazo):** que el profesor y el salón digan "wow". Que la landing se vea como un producto real. Que la demo en vivo funcione — con plan B para WiFi caído.
- **Para el producto:** usuarios que vuelven (retención semana a semana), notas consultadas, % que usa las herramientas (calculadora, simulador), NPS informal ("¿se lo recomendarías a un pana?").

## Contexto académico

Este proyecto es la entrega final de **Herramientas Tecnológicas** (UCAT, primer año de Marketing). Eso sube la vara del frontend (tiene que impresionar en una expo presencial) y, además, **el profesor evalúa los prompts** usados para construirlo — por eso se llevan registrados en `docs/PROMPTS.md`. Nada de esto cambia que lo construimos como producto de verdad, no como tarea.

## Qué NO es UCAT+ (no-goals)

- No es un sistema oficial ni pretende serlo. No reemplaza la matrícula, los trámites, ni nada administrativo.
- No es un lugar para hacer trámites con la universidad.
- No es una red social (aunque tenga features comunitarias acotadas).
- No es un negocio (por ahora).
- No publica data identificable de nadie. Lo agregado va anonimizado o no va.
- No explica públicamente cómo obtiene las notas.

## Decisiones pendientes que afectan la visión

Lista completa en `001-sprint-0-setup.md` → "Decisiones bloqueantes". En corto: nombre definitivo del producto, dominio, paleta / identidad visual, repo público o privado, licencia, método de login, y confirmar Gemini como el LLM.
