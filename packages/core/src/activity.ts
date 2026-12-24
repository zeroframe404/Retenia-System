/** Tarjeta: se responde de memoria y cada uno se corrige al ver el reverso. */
export interface Flashcard {
  type: "flashcard";
  front: string;
  back: string;
  hint?: string;
}

/** Opción múltiple, con una o varias respuestas correctas. */
export interface MultipleChoice {
  type: "multipleChoice";
  prompt: string;
  options: { text: string; correct: boolean; feedback?: string }[];
  hint?: string;
}

/** Texto con huecos: «La capital de {{Perú}} es {{Lima}}». Con `|` se separan alternativas. */
export interface FillBlanks {
  type: "fillBlanks";
  text: string;
  hint?: string;
}

export type Activity = Flashcard | MultipleChoice | FillBlanks;
export type ActivityType = Activity["type"];

/** Resultado de corregir una respuesta. El puntaje va de 0 a 1. */
export interface Outcome {
  score: number;
  correct: boolean;
}

export const recallRatings = ["again", "hard", "good", "easy"] as const;
export type RecallRating = (typeof recallRatings)[number];

export const confidences = ["low", "medium", "high"] as const;
export type Confidence = (typeof confidences)[number];

/** Lo que queda registrado de cada respuesta, igual para todas las actividades. */
export interface Attempt extends Outcome {
  activity: ActivityType;
  /** Si se pidió una pista: un acierto con ayuda vale menos que uno sin ayuda. */
  helped: boolean;
  confidence: Confidence | null;
  durationMs: number;
  answeredAt: number;
}

export function gradeRecall(rating: RecallRating): Outcome {
  const correct = rating !== "again";
  return { score: correct ? 1 : 0, correct };
}

/** Cada opción equivocada resta una acertada, para que marcar todas no sirva. */
export function gradeChoice(activity: MultipleChoice, selected: ReadonlySet<number>): Outcome {
  const total = activity.options.filter((option) => option.correct).length;
  if (total === 0) throw new RangeError("La pregunta necesita al menos una opción correcta");
  let balance = 0;
  for (const [index, option] of activity.options.entries()) {
    if (selected.has(index)) balance += option.correct ? 1 : -1;
  }
  const score = Math.max(0, balance) / total;
  return { score, correct: score === 1 };
}

export type BlankSegment = { text: string } | { answers: string[] };

export function parseBlanks(text: string): BlankSegment[] {
  // Al separar con un grupo, los huecos quedan en las posiciones impares.
  return text.split(/\{\{(.+?)\}\}/).flatMap((part, index): BlankSegment[] => {
    if (index % 2 === 0) return part === "" ? [] : [{ text: part }];
    return [{ answers: part.split("|").map((answer) => answer.trim()) }];
  });
}

/** «accent» es un acierto al que solo le falta o le sobra una tilde. */
export type BlankResult = "correct" | "accent" | "wrong";

function normalize(text: string): string {
  return text.normalize("NFC").trim().replaceAll(/\s+/g, " ").toLowerCase();
}

/** Quita tildes y diéresis, pero no la virgulilla: «año» y «ano» son palabras distintas. */
function withoutAccents(text: string): string {
  return text
    .normalize("NFD")
    .replaceAll(/[\u0301\u0308]/g, "")
    .normalize("NFC");
}

export function checkBlank(accepted: readonly string[], given: string): BlankResult {
  const answer = normalize(given);
  const options = accepted.map(normalize);
  if (options.includes(answer)) return "correct";
  return options.map(withoutAccents).includes(withoutAccents(answer)) ? "accent" : "wrong";
}

export function gradeBlanks(
  activity: FillBlanks,
  given: readonly string[],
): Outcome & { blanks: BlankResult[] } {
  const accepted = parseBlanks(activity.text).flatMap((segment) =>
    "answers" in segment ? [segment.answers] : [],
  );
  if (accepted.length === 0) throw new RangeError("El texto necesita al menos un hueco");
  const blanks = accepted.map((answers, index) => checkBlank(answers, given[index] ?? ""));
  const score = blanks.filter((blank) => blank !== "wrong").length / blanks.length;
  return { score, correct: score === 1, blanks };
}
