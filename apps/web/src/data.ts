import { createContext, use } from "react";

/**
 * Lo que las pantallas muestran de quien estudia. Todavía no hay de dónde leerlo,
 * así que arranca vacío; cada fase llena su parte con datos reales.
 */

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

export interface Course {
  name: string;
  sectionsDone: number;
  sectionsTotal: number;
  currentTopic: string;
  modules: Module[];
}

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

export interface RouteMaterial {
  name: string;
  kind: MaterialKind;
  from: "library" | "upload";
}

export interface Exam {
  name: string;
  /** Fecha en formato AAAA-MM-DD. */
  date: string;
  daysLeft: number;
  weeklyHours: number;
  todayTopic: string;
  topics: { name: string; weight: number; readiness: "ready" | "review" | "inProgress" }[];
  plan: { day: "today" | "thursday" | "saturday"; topic: string | null; minutes: number }[];
  mocks: { date: string; result: number; confidence: number; minutes: number }[];
  /** Aviso de que al ritmo actual no se llega. */
  warning?: { hours: number; topic: string };
}

export type Proof = "yes" | "partial" | "no";
export type ConceptStatus = "mastered" | "inProgress" | "review" | "new" | "locked";

export interface Progress {
  totals: Record<"mastered" | "inProgress" | "review" | "new", number>;
  masteredSeries: number[];
  concepts: {
    name: string;
    status: ConceptStatus;
    proofs: [Proof, Proof, Proof];
    reason: string;
  }[];
  map: { name: string; status: ConceptStatus; x: number; y: number }[];
  /** Pares de índices de `map`: el primero es requisito del segundo. */
  links: [number, number][];
  mistakes: { title: string; detail: string }[];
}

export interface Session {
  topic: string;
  source: string;
  questions: {
    text: string;
    options: string[];
    answer: number;
    hint: string;
    explanation: string;
  }[];
  result: {
    exercises: number;
    withoutHelp: number;
    reviewsOnTime: number;
    errorsFixed: number;
    errors: number;
  };
  changes: { concept: string; before: ConceptStatus; now: ConceptStatus; days: number }[];
}

export type TitleId = "baron" | "count" | "duke" | "archduke";

export interface StudyData {
  streakDays: number;
  daysThisWeek: number;
  weeklyGoal: number;
  /** La racha más larga hasta ahora, que es la marca a superar. */
  bestStreakDays: number;
  studiedToday: boolean;
  pendingReviews: number;
  studiedMinutes: number;
  /** Repasos de cada día, del más viejo a hoy. */
  reviewsPerDay: number[];
  neurobits: number;
  protectors: number;
  ownedTitles: TitleId[];
  neurobitsHistory: { id: string; amount: number; text: string; when: string }[];
  course: Course | null;
  exam: Exam | null;
  materials: Material[];
  routeMaterials: RouteMaterial[];
  progress: Progress;
  session: Session | null;
  notifications: { id: string; to: string; text: string }[];
  reminders: { id: string; text: string; done: boolean }[];
  note: string | null;
  track: { title: string; artist: string; progress: number } | null;
  word: { term: string; meaning: string } | null;
  weather: {
    city: string;
    temperature: number;
    feels: number;
    max: number;
    min: number;
  } | null;
  /** Gasto en IA del mes, en dólares. */
  aiSpent: number;
}

export const emptyData: StudyData = {
  streakDays: 0,
  daysThisWeek: 0,
  weeklyGoal: 5,
  bestStreakDays: 0,
  studiedToday: false,
  pendingReviews: 0,
  studiedMinutes: 0,
  reviewsPerDay: [],
  neurobits: 0,
  protectors: 0,
  ownedTitles: [],
  neurobitsHistory: [],
  course: null,
  exam: null,
  materials: [],
  routeMaterials: [],
  progress: {
    totals: { mastered: 0, inProgress: 0, review: 0, new: 0 },
    masteredSeries: [],
    concepts: [],
    map: [],
    links: [],
    mistakes: [],
  },
  session: null,
  notifications: [],
  reminders: [],
  note: null,
  track: null,
  word: null,
  weather: null,
  aiSpent: 0,
};

export const DataContext = createContext<StudyData>(emptyData);

export function useData(): StudyData {
  return use(DataContext);
}
