/**
 * Datos de ejemplo del diseño. Tienen la forma que tendrán los reales (estados,
 * números y fechas), para que la API los pueda reemplazar sin tocar las pantallas.
 * El contenido va en español, como lo escribiría quien estudia.
 */

/** Nombre del saludo en el uso local, donde el servidor no sabe cómo te llamas. */
export const demoName = "Thomi";

export const summary = { streakDays: 3, weeklyGoal: 5, daysThisWeek: 4, neurobits: 240 };

export const course = {
  name: "Cálculo I",
  sectionsDone: 2,
  sectionsTotal: 5,
  currentTopic: "reglas de derivación",
};

export const nextExam = {
  name: "Parcial de Cálculo",
  date: "2027-01-04",
  daysLeft: 12,
  weeklyHours: 6,
  todayTopic: "Continuidad",
};

export const weather = {
  city: "Buenos Aires",
  temperature: 24,
  feels: 25,
  max: 29,
  min: 18,
  sky: "partlyCloudy",
} as const;

export const reminders = [
  { id: "r1", text: "Leer el capítulo 3", done: true },
  { id: "r2", text: "Entregar la guía 2", done: false },
  { id: "r3", text: "Imprimir apuntes, 20:00", done: false },
];

export const quickNote = "Preguntar en clase por qué la derivada de una constante es cero.";

export const word = { term: "to retain", meaning: "retener" };

export type LessonStatus = "mastered" | "current" | "locked";

export interface Lesson {
  title: string;
  status: LessonStatus;
  /** Posición en el camino: izquierda, centro o derecha. */
  step: -1 | 0 | 1;
  percent?: number;
}

export interface Module {
  title: string;
  status: LessonStatus;
  sections: { title: string; lessons: Lesson[] }[];
}

export const modules: Module[] = [
  {
    title: "Funciones y límites",
    status: "mastered",
    sections: [
      {
        title: "Funciones",
        lessons: [
          { title: "Qué es una función", status: "mastered", step: -1 },
          { title: "Gráficas", status: "mastered", step: 0 },
          { title: "Composición", status: "mastered", step: 1 },
        ],
      },
      {
        title: "Límites",
        lessons: [
          { title: "Idea de límite", status: "mastered", step: 0 },
          { title: "Límites laterales", status: "mastered", step: -1 },
        ],
      },
    ],
  },
  {
    title: "Derivadas",
    status: "current",
    sections: [
      {
        title: "La derivada",
        lessons: [
          { title: "La derivada como pendiente", status: "mastered", step: 0 },
          { title: "Reglas de derivación", status: "current", step: 1, percent: 60 },
          { title: "Tangentes", status: "locked", step: 0 },
        ],
      },
      {
        title: "Regla de la cadena",
        lessons: [
          { title: "Funciones compuestas", status: "locked", step: -1 },
          { title: "Práctica", status: "locked", step: 0 },
        ],
      },
    ],
  },
  { title: "Integrales", status: "locked", sections: [] },
];

export type MaterialKind =
  "folder" | "document" | "pdf" | "recording" | "youtube" | "web" | "board" | "video";

export type MaterialStatus =
  | { type: "ready" }
  | { type: "uploading"; done: number; total: number }
  | { type: "transcribing"; percent: number };

export interface Material {
  name: string;
  kind: MaterialKind;
  status: MaterialStatus;
  /** Horas desde la última modificación. */
  ageHours: number;
}

const ready: MaterialStatus = { type: "ready" };

export const materials: Material[] = [
  { name: "Práctica", kind: "folder", status: ready, ageHours: 1 },
  {
    name: "Parciales viejos",
    kind: "folder",
    status: { type: "uploading", done: 3, total: 5 },
    ageHours: 48,
  },
  { name: "La derivada como pendiente", kind: "document", status: ready, ageHours: 2 },
  { name: "Apuntes de clase 4", kind: "pdf", status: ready, ageHours: 24 },
  {
    name: "Clase del 12 de marzo",
    kind: "recording",
    status: { type: "transcribing", percent: 40 },
    ageHours: 25,
  },
  { name: "Qué es una derivada", kind: "youtube", status: ready, ageHours: 72 },
  { name: "Límites laterales", kind: "web", status: ready, ageHours: 73 },
  { name: "Dibujo de tangentes", kind: "board", status: ready, ageHours: 96 },
];

export const routeMaterials: { name: string; kind: MaterialKind; from: "library" | "upload" }[] = [
  { name: "Apuntes de clase 4", kind: "pdf", from: "library" },
  { name: "Clase del 12 de marzo", kind: "recording", from: "library" },
  { name: "Qué es una derivada", kind: "video", from: "upload" },
];

export const examTopics = [
  { name: "Límites", weight: 30, readiness: "ready" },
  { name: "Continuidad", weight: 20, readiness: "review" },
  { name: "Derivadas", weight: 50, readiness: "inProgress" },
] as const;

export const studyPlan = [
  { day: "today", topic: "Derivadas", minutes: 40 },
  { day: "thursday", topic: "Continuidad", minutes: 30 },
  { day: "saturday", topic: null, minutes: 60 },
] as const;

export const mockExams = [
  { date: "2026-12-18", result: 62, confidence: 80, minutes: 52 },
  { date: "2026-12-10", result: 48, confidence: 70, minutes: 60 },
];

export const progressTotals = { mastered: 18, inProgress: 9, review: 5, new: 21 };
export const masteredSeries = [2, 5, 4, 10, 15];
export const reviewsPerDay = [14, 22, 10, 26, 18, 28];

export type Proof = "yes" | "partial" | "no";
export type ConceptStatus = "mastered" | "inProgress" | "review" | "new" | "locked";

export const concepts: {
  name: string;
  status: ConceptStatus;
  proofs: [Proof, Proof, Proof];
  reason: string;
}[] = [
  {
    name: "Límite",
    status: "mastered",
    proofs: ["yes", "yes", "yes"],
    reason: "Aciertos en 3 semanas",
  },
  {
    name: "Derivada",
    status: "inProgress",
    proofs: ["yes", "partial", "no"],
    reason: "Falta aplicarla",
  },
  {
    name: "Recta tangente",
    status: "review",
    proofs: ["yes", "yes", "no"],
    reason: "24 días sin repasar",
  },
  {
    name: "Regla de la cadena",
    status: "new",
    proofs: ["no", "no", "no"],
    reason: "Bloqueado por Derivada",
  },
];

export const conceptMap: { name: string; status: ConceptStatus; x: number; y: number }[] = [
  { name: "Límite", status: "mastered", x: 5, y: 50 },
  { name: "Derivada", status: "inProgress", x: 37, y: 28 },
  { name: "Regla de la cadena", status: "locked", x: 76, y: 28 },
  { name: "Recta tangente", status: "review", x: 76, y: 76 },
];

/** Pares de índices de `conceptMap`: el primero es requisito del segundo. */
export const conceptLinks = [
  [0, 1],
  [1, 2],
  [1, 3],
] as const;

export const mistakes = [
  { title: "Derivada de x³", detail: "Respondiste x². Falta multiplicar por el exponente." },
  { title: "Regla de la cadena", detail: "Derivaste solo la función de afuera." },
  { title: "Límite lateral", detail: "Mezclaste el límite por izquierda y por derecha." },
];

export const characters = [
  { id: "base", price: 0 },
  { id: "strict", price: 500 },
  { id: "funny", price: 500 },
] as const;

export const protector = { price: 100, owned: 1, max: 2 };

export const assistantExample = {
  request: "Agrega el parcial de Cálculo el 4 de enero",
  answer: "Listo, quedó el 04/01/2027 en Exámenes.",
  link: "Ver en Exámenes",
};

export const session = {
  topic: "Reglas de derivación",
  total: 12,
  /** La demo empieza en las dos últimas preguntas. */
  startAt: 11,
  source: "Apuntes de clase 4",
  questions: [
    {
      text: "¿Cuál es la derivada de x³?",
      options: ["3x²", "x²", "3x", "x³ / 3"],
      answer: 0,
      hint: "Fijate qué pasa con el exponente al derivar.",
      explanation:
        "Regla de la potencia: el exponente baja multiplicando y se le resta 1. Queda 3x².",
    },
    {
      text: "¿Cuál es la derivada de una constante?",
      options: ["1", "0", "La misma constante", "No existe"],
      answer: 1,
      hint: "Pensá en la pendiente de una recta horizontal.",
      explanation: "Una constante no cambia, así que su pendiente es 0.",
    },
  ],
  result: { exercises: 12, withoutHelp: 9, reviewsOnTime: 12, errorsFixed: 1, errors: 3 },
  changes: [
    { concept: "Continuidad", before: "review", now: "inProgress", days: 4 },
    { concept: "Derivada", before: "inProgress", now: "inProgress", days: 6 },
  ],
} as const;
