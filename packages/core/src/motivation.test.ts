import { describe, expect, it } from "vitest";
import { studyLevel, studyLight, weekRace } from "./motivation.js";

describe("studyLight", () => {
  const onPace = {
    started: true,
    daysStudied: 2,
    weeklyGoal: 5,
    daysLeft: 5,
    pendingReviews: 0,
  };

  it("está apagado antes de la primera sesión", () => {
    expect(studyLight({ ...onPace, started: false, daysStudied: 0, daysLeft: 1 })).toBe("off");
  });

  it("está en verde cuando la meta tiene margen y no hay repasos pendientes", () => {
    expect(studyLight(onPace)).toBe("green");
  });

  it("está en amarillo cuando hay repasos pendientes", () => {
    expect(studyLight({ ...onPace, pendingReviews: 3 })).toBe("yellow");
  });

  it("está en rojo cuando para la meta hacen falta todos los días que quedan, o más", () => {
    expect(studyLight({ ...onPace, daysLeft: 3 })).toBe("red");
    expect(studyLight({ ...onPace, daysLeft: 1, pendingReviews: 3 })).toBe("red");
  });

  it("no vuelve a rojo cuando la meta ya está cumplida", () => {
    expect(studyLight({ ...onPace, daysStudied: 5, daysLeft: 0 })).toBe("green");
  });
});

describe("studyLevel", () => {
  it("empieza en el primer nivel, a un concepto del siguiente", () => {
    expect(studyLevel(0)).toEqual({ level: 0, next: 1, progress: 0 });
  });

  it("sube de nivel al llegar a cada umbral", () => {
    expect([1, 5, 15, 40].map((mastered) => studyLevel(mastered).level)).toEqual([1, 2, 3, 4]);
    expect(studyLevel(4).level).toBe(1);
  });

  it("mide cuánto del camino al siguiente nivel está hecho", () => {
    expect(studyLevel(3)).toEqual({ level: 1, next: 5, progress: 0.5 });
  });

  it("no tiene siguiente en el último nivel", () => {
    expect(studyLevel(200)).toEqual({ level: 4, next: null, progress: 1 });
  });
});

describe("weekRace", () => {
  // Del más viejo a hoy: un día de hace dos semanas, la semana pasada entera y de lunes a
  // miércoles de esta.
  const history = [9, 5, 0, 4, 6, 0, 3, 2, 8, 1, 4];
  const wednesday = 2;

  it("compara lo que va de esta semana con toda la anterior", () => {
    expect(weekRace(history, wednesday)).toEqual({ thisWeek: 13, lastWeek: 20, toBeat: 8 });
  });

  it("no pide nada cuando ya se superó la semana anterior", () => {
    expect(weekRace([1, 0, 0, 0, 0, 0, 0, 5], 0)).toEqual({ thisWeek: 5, lastWeek: 1, toBeat: 0 });
  });

  it("no inventa una semana anterior si no hay historia", () => {
    expect(weekRace([], wednesday)).toEqual({ thisWeek: 0, lastWeek: 0, toBeat: 0 });
    expect(weekRace([3, 4], wednesday)).toEqual({ thisWeek: 7, lastWeek: 0, toBeat: 0 });
  });
});
