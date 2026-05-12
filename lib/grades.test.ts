import { describe, it, expect } from "vitest";

import { currentWeightedAverage, requiredScoreToPass } from "./grades";

describe("currentWeightedAverage", () => {
  it("devuelve null si no hay nada calificado", () => {
    expect(currentWeightedAverage([{ weight: 0.5, score: null }])).toBeNull();
  });

  it("promedia ponderando solo lo ya calificado", () => {
    // Parcial de 30% sacado en 14, el resto sin calificar → promedio actual = 14.
    expect(
      currentWeightedAverage([
        { weight: 0.3, score: 14 },
        { weight: 0.7, score: null },
      ]),
    ).toBeCloseTo(14);
  });

  it("promedia bien con varias evaluaciones calificadas", () => {
    // 20% en 18 + 30% en 12 → (3.6 + 3.6) / 0.5 = 14.4
    expect(
      currentWeightedAverage([
        { weight: 0.2, score: 18 },
        { weight: 0.3, score: 12 },
        { weight: 0.5, score: null },
      ]),
    ).toBeCloseTo(14.4);
  });
});

describe("requiredScoreToPass", () => {
  it("0 si ya estás aprobado pase lo que pase", () => {
    // 80% sacado en 15 → 12 puntos asegurados (de 20). Aprobado seguro.
    expect(
      requiredScoreToPass([
        { weight: 0.8, score: 15 },
        { weight: 0.2, score: null },
      ]),
    ).toBe(0);
  });

  it("calcula la nota necesaria en lo que falta", () => {
    // 50% sacado en 8 (aporta 4). Falta 50%. Para llegar a 10 necesitas 12 en lo que falta.
    expect(
      requiredScoreToPass([
        { weight: 0.5, score: 8 },
        { weight: 0.5, score: null },
      ]),
    ).toBe(12);
  });

  it("null si ya no queda nada por evaluar", () => {
    expect(requiredScoreToPass([{ weight: 1, score: 9 }])).toBeNull();
  });

  it("puede pedir más que la nota máxima (imposible aprobar)", () => {
    // 80% sacado en 5 (aporta 4). Falta 20%. Para 10 necesitarías 30 en ese 20% → imposible.
    expect(
      requiredScoreToPass([
        { weight: 0.8, score: 5 },
        { weight: 0.2, score: null },
      ]),
    ).toBe(30);
  });

  it("respeta una nota mínima distinta", () => {
    // Cátedra que exige 12 para aprobar. 50% en 10 (aporta 5). Falta 50%. Necesitas 14.
    expect(
      requiredScoreToPass(
        [
          { weight: 0.5, score: 10 },
          { weight: 0.5, score: null },
        ],
        12,
      ),
    ).toBe(14);
  });
});
