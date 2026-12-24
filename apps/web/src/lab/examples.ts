import type { FillBlanks, Flashcard, MultipleChoice } from "@retenia/core";
import type { Language } from "../messages";

export interface Examples {
  flashcard: Flashcard[];
  multipleChoice: MultipleChoice[];
  fillBlanks: FillBlanks[];
}

/** Contenido inventado para probar. No sale de ningún material de estudio. */
export const examples: Record<Language, Examples> = {
  es: {
    flashcard: [
      {
        type: "flashcard",
        front: "¿Qué hace la mitocondria?",
        back: "Produce la mayor parte de la energía (ATP) que usa la célula.",
        hint: "Piensa en una central eléctrica.",
      },
      {
        type: "flashcard",
        front: "Although",
        back: "Aunque. «Although it was late, we kept talking.»",
        hint: "Une dos ideas que se contradicen.",
      },
    ],
    multipleChoice: [
      {
        type: "multipleChoice",
        prompt: "¿Qué planeta es el más grande del sistema solar?",
        options: [
          { text: "Saturno", correct: false, feedback: "Es el segundo." },
          {
            text: "Júpiter",
            correct: true,
            feedback: "Tiene más masa que todos los demás juntos.",
          },
          { text: "Neptuno", correct: false, feedback: "Es el más lejano al Sol." },
          { text: "La Tierra", correct: false, feedback: "Es el quinto en tamaño." },
        ],
        hint: "Tiene una gran mancha roja.",
      },
      {
        type: "multipleChoice",
        prompt: "¿Cuáles de estos números son primos?",
        options: [
          { text: "2", correct: true, feedback: "Es el único primo par." },
          { text: "9", correct: false, feedback: "Es 3 × 3." },
          { text: "11", correct: true },
          { text: "15", correct: false, feedback: "Es 3 × 5." },
        ],
        hint: "Un primo solo se divide por 1 y por sí mismo.",
      },
    ],
    fillBlanks: [
      {
        type: "fillBlanks",
        text: "Las plantas toman {{dióxido de carbono|CO2}} del aire y liberan {{oxígeno|O2}}. Este proceso se llama {{fotosíntesis}}.",
        hint: "El nombre del proceso combina «luz» y «unión».",
      },
      {
        type: "fillBlanks",
        text: "She {{has lived|'s lived}} in Lima since 2019, but she {{was born}} in Quito.",
        hint: "La primera acción continúa hoy; la segunda ya terminó.",
      },
    ],
  },
  en: {
    flashcard: [
      {
        type: "flashcard",
        front: "What does the mitochondrion do?",
        back: "It makes most of the energy (ATP) the cell uses.",
        hint: "Think of a power plant.",
      },
      {
        type: "flashcard",
        front: "Aunque",
        back: "Although. “Aunque era tarde, seguimos hablando.”",
        hint: "It joins two ideas that clash.",
      },
    ],
    multipleChoice: [
      {
        type: "multipleChoice",
        prompt: "Which is the largest planet in the solar system?",
        options: [
          { text: "Saturn", correct: false, feedback: "It’s the second largest." },
          {
            text: "Jupiter",
            correct: true,
            feedback: "It has more mass than all the others combined.",
          },
          { text: "Neptune", correct: false, feedback: "It’s the farthest from the Sun." },
          { text: "Earth", correct: false, feedback: "It’s the fifth largest." },
        ],
        hint: "It has a great red spot.",
      },
      {
        type: "multipleChoice",
        prompt: "Which of these numbers are prime?",
        options: [
          { text: "2", correct: true, feedback: "It’s the only even prime." },
          { text: "9", correct: false, feedback: "It’s 3 × 3." },
          { text: "11", correct: true },
          { text: "15", correct: false, feedback: "It’s 3 × 5." },
        ],
        hint: "A prime divides only by 1 and itself.",
      },
    ],
    fillBlanks: [
      {
        type: "fillBlanks",
        text: "Plants take {{carbon dioxide|CO2}} from the air and release {{oxygen|O2}}. This process is called {{photosynthesis}}.",
        hint: "The name of the process combines “light” and “putting together”.",
      },
      {
        type: "fillBlanks",
        text: "Ella {{vive}} en Lima desde 2019, pero {{nació}} en Quito.",
        hint: "The first action continues today; the second is finished.",
      },
    ],
  },
};
