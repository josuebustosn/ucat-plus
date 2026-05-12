/**
 * Cálculos sobre notas. Lógica pura, sin dependencias — fácil de testear y reusar
 * (la usaremos en el dashboard, en la calculadora "¿qué necesito para pasar?" y en el simulador).
 *
 * En UCAT la escala estándar es 0–20 y la nota mínima para aprobar suele ser 10
 * (ambas configurables por si alguna materia/cátedra cambia el criterio).
 */

export const DEFAULT_MAX_SCORE = 20;
export const DEFAULT_PASS_MARK = 10;

export interface Evaluation {
  /** Peso de la evaluación sobre el total del curso, en 0–1. La suma de todas debería dar 1. */
  weight: number;
  /** Nota obtenida en escala 0..maxScore, o `null` si todavía no se ha evaluado. */
  score: number | null;
}

/** Promedio ponderado actual, considerando solo las evaluaciones ya calificadas. */
export function currentWeightedAverage(evals: Evaluation[]): number | null {
  const graded = evals.filter((e): e is Evaluation & { score: number } => e.score !== null);
  const totalWeight = graded.reduce((sum, e) => sum + e.weight, 0);
  if (totalWeight <= 0) return null;
  const weighted = graded.reduce((sum, e) => sum + e.score * e.weight, 0);
  return weighted / totalWeight;
}

/**
 * Nota promedio que necesitas en lo que falta por evaluar para alcanzar `passMark` en el curso.
 *
 * Devuelve:
 *  - `0` si ya estás aprobado pase lo que pase,
 *  - un número en `(0, maxScore]` si es alcanzable normalmente,
 *  - un número `> maxScore` si necesitarías más que la nota máxima (imposible aprobar),
 *  - `null` si ya no queda nada por evaluar (el resultado del curso ya está decidido).
 */
export function requiredScoreToPass(
  evals: Evaluation[],
  passMark = DEFAULT_PASS_MARK,
): number | null {
  const earned = evals
    .filter((e): e is Evaluation & { score: number } => e.score !== null)
    .reduce((sum, e) => sum + e.score * e.weight, 0);
  const remainingWeight = evals
    .filter((e) => e.score === null)
    .reduce((sum, e) => sum + e.weight, 0);

  if (remainingWeight <= 0) return null;

  const needed = (passMark - earned) / remainingWeight;
  if (needed <= 0) return 0;
  return Number(needed.toFixed(2));
}
