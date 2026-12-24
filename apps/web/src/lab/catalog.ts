import type { ActivityType } from "@retenia/core";

/** Qué inteligencia artificial puede usar una función. */
export type AiNeed = "claude" | "voice" | "pronunciation" | "image" | "video";

interface PlannedTool {
  id: string;
  ai?: readonly AiNeed[];
}

/** Las que ya se pueden probar. */
export const readyTools = [
  "flashcard",
  "multipleChoice",
  "fillBlanks",
] as const satisfies readonly ActivityType[];

/** Las que faltan, según los requisitos. Al construir una, pasa a la lista de arriba. */
export const plannedGroups = [
  {
    id: "questions",
    tools: [
      { id: "trueFalse", ai: ["claude"] },
      { id: "mediaChoice", ai: ["image"] },
      { id: "timedMath" },
    ],
  },
  {
    id: "ordering",
    tools: [
      { id: "imageSequence", ai: ["image"] },
      { id: "orderParagraphs" },
      { id: "dragImages", ai: ["image"] },
      { id: "dragText" },
      { id: "imagePairs", ai: ["image"] },
    ],
  },
  {
    id: "zones",
    tools: [
      { id: "occlusion" },
      { id: "hotspots" },
      { id: "findHotspots" },
      { id: "interactiveMap" },
      { id: "juxtaposition" },
      { id: "tour360" },
    ],
  },
  {
    id: "methods",
    tools: [
      { id: "freeRecall", ai: ["claude"] },
      { id: "feynman", ai: ["claude"] },
      { id: "why", ai: ["claude"] },
      { id: "gradedProblems", ai: ["claude"] },
      { id: "ownSummary", ai: ["claude"] },
      { id: "tutor", ai: ["claude"] },
      { id: "narratedBoard", ai: ["claude", "voice"] },
    ],
  },
  {
    id: "guidedText",
    tools: [{ id: "markWords" }, { id: "cornell", ai: ["claude"] }, { id: "stepDocs" }],
  },
  {
    id: "english",
    tools: [
      { id: "levelTest", ai: ["claude", "voice"] },
      { id: "vocabulary", ai: ["voice"] },
      { id: "minimalPairs", ai: ["voice"] },
      { id: "pronunciation", ai: ["pronunciation", "voice"] },
      { id: "shadowing", ai: ["pronunciation", "voice"] },
      { id: "conversation", ai: ["claude", "voice"] },
      { id: "writing", ai: ["claude"] },
    ],
  },
  {
    id: "information",
    tools: [
      { id: "accordion" },
      { id: "infoWall" },
      { id: "timeline" },
      { id: "checkCalendar" },
      { id: "charts" },
      { id: "iframe" },
      { id: "ownPage" },
      { id: "recordAudio" },
    ],
  },
  { id: "games", tools: [{ id: "crossword" }, { id: "wordSearch" }, { id: "memory" }] },
  {
    id: "containers",
    tools: [
      { id: "exam" },
      { id: "book" },
      { id: "presentation" },
      { id: "branchingVideo", ai: ["claude", "voice", "image", "video"] },
      { id: "spreadsheet" },
    ],
  },
] as const satisfies readonly { id: string; tools: readonly PlannedTool[] }[];

export type ReadyTool = (typeof readyTools)[number];
export type PlannedGroup = (typeof plannedGroups)[number];
export type PlannedToolId = PlannedGroup["tools"][number]["id"];

export function isReadyTool(id: string | undefined): id is ReadyTool {
  return readyTools.some((tool) => tool === id);
}
