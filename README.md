<div align="center">

# UCAT+

**Tus notas de la UCAT, como deberían verse.**

Una capa moderna sobre la consulta de calificaciones de la Universidad Católica del Táchira — la misma información de siempre, con una experiencia pensada para el teléfono, gráficos de tu evolución, herramientas para planear tus parciales y análisis personalizado de tu rendimiento.

</div>

> ⚠️ Proyecto no oficial, hecho por estudiantes. No está afiliado ni respaldado por la UCAT.

---

## ✨ Qué hace

- **Dashboard claro** — todas tus materias del semestre en un vistazo, con tu promedio y tu progreso.
- **Evolución en el tiempo** — mira cómo se ha movido tu promedio semestre a semestre.
- **Detalle por materia** — cada evaluación, lo que falta, y cuánto pesa.
- **"¿Qué necesito para pasar?"** — calculadora que te dice exactamente qué nota necesitas en lo que queda.
- **Simulador de promedio** — mueve sliders y ve cómo cambiaría tu promedio antes de que pase.
- **Análisis con IA** — lectura de tu rendimiento, alerta temprana si vas en riesgo, y recomendaciones concretas.
- **Comparte tu progreso** — exporta una imagen lista para redes o un PDF.
- **Avísame** — notificación por WhatsApp cuando salga una nota nueva. *(en camino)*

Y se ve increíble. Esa es parte de la idea.

---

## 🧱 Stack

| | |
|---|---|
| **Frontend** | Next.js 15 (App Router) · TypeScript · Tailwind CSS v4 · shadcn/ui |
| **Animación** | Motion · Three.js · Aceternity UI |
| **Datos / estado** | Recharts · TanStack Query · Zustand |
| **Backend** | Supabase — Postgres · Auth · Edge Functions · Row Level Security |
| **IA** | Google Gemini |
| **Infra** | Vercel · Supabase |

---

## 🔐 Privacidad

Tus datos académicos son sensibles y los tratamos así:

- Tus credenciales de la UCAT **nunca se guardan en texto plano**.
- Tus notas se almacenan **cifradas** y con **aislamiento estricto por usuario** — nadie más ve lo que es tuyo.
- Hay límites de uso por usuario para mantener el servicio sano y respetuoso con los sistemas de la universidad.

Lee los Términos y Condiciones y la Política de Privacidad antes de usarlo. *(en preparación)*

---

## 🚀 Desarrollo

> Requisitos: Node.js 20 o superior, una cuenta de Supabase y una API key de Google Gemini.

```bash
# 1. Clonar e instalar
git clone <repo>
cd ucat-plus
npm install

# 2. Variables de entorno
cp .env.example .env.local
# completa los valores en .env.local

# 3. Supabase local (opcional, recomendado)
supabase start
supabase db reset

# 4. Levantar
npm run dev
```

El setup detallado paso a paso está en [`docs/specs/001-sprint-0-setup.md`](docs/specs/001-sprint-0-setup.md).

---

## 📚 Documentación

- [`docs/specs/000-vision.md`](docs/specs/000-vision.md) — la visión del producto.
- [`docs/specs/`](docs/specs/) — specs por feature (spec antes que código).
- [`docs/architecture/`](docs/architecture/) — decisiones de arquitectura (ADRs).
- [`docs/PROMPTS.md`](docs/PROMPTS.md) — registro de los prompts usados para construir el proyecto.
- [`CLAUDE.md`](CLAUDE.md) — contexto para trabajar el repo con Claude Code.

---

## 👥 Equipo

Proyecto desarrollado para la materia *Herramientas Tecnológicas* — UCAT, Marketing.

- _[Nombre]_ — _[rol]_
- _[Nombre]_ — _[rol]_

---

## 📄 Licencia

© 2026 — Todos los derechos reservados. *(licencia por definir — ver decisiones pendientes en `docs/specs/001-sprint-0-setup.md`)*
