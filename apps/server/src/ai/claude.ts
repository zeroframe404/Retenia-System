import Anthropic from "@anthropic-ai/sdk";

const MODEL = "claude-opus-5-6";
const TIMEOUT_MS = 30_000;

/** Motivos por los que Claude no responde, en términos que la interfaz sabe explicar. */
export type ClaudeProblem =
  "invalid_key" | "no_workspace" | "no_access" | "no_credit" | "spend_limit" | "busy" | "offline";

export class ClaudeError extends Error {
  constructor(
    readonly problem: ClaudeProblem,
    cause: unknown,
  ) {
    super(`Claude no respondió: ${problem}`, { cause });
  }
}

type Fetch = typeof fetch;

function connect(apiKey: string, fetch: Fetch): Anthropic {
  // La dirección va fija: una variable del entorno no puede desviar la clave.
  return new Anthropic({
    apiKey,
    baseURL: "https://api.anthropic.com",
    timeout: TIMEOUT_MS,
    maxRetries: 1,
    fetch,
  });
}

/** `onBadRequest` es lo que significa un 400 en un pedido que se sabe bien armado. */
function toProblem(error: unknown, onBadRequest: ClaudeProblem): ClaudeProblem | null {
  if (error instanceof Anthropic.APIConnectionError) return "offline";
  if (!(error instanceof Anthropic.APIError)) return null;
  if (error.errorCode === "enforced_spend_limit_reached") return "spend_limit";
  switch (error.status) {
    case 400:
      return onBadRequest;
    case 401:
      return "invalid_key";
    case 402:
      return "no_credit";
    case 403:
    case 404:
      return "no_access";
    default:
      return "busy";
  }
}

async function explain<T>(onBadRequest: ClaudeProblem, action: () => Promise<T>): Promise<T> {
  try {
    return await action();
  } catch (error) {
    const problem = toProblem(error, onBadRequest);
    throw problem ? new ClaudeError(problem, error) : error;
  }
}

/** Comprueba la clave pidiendo la lista de modelos, que no tiene costo. */
export async function checkKey(key: string, fetch: Fetch): Promise<void> {
  // Sin espacio de trabajo, este pedido es lo único que Claude puede objetar.
  await explain("no_workspace", () => connect(key, fetch).models.list({ limit: 1 }));
}

const GREETING = {
  es: "Saluda en español, en una sola frase corta, a alguien que va a estudiar contigo.",
  en: "In English, greet someone who is about to study with you, in one short sentence.",
};

/** Le pide a Claude una frase: prueba de punta a punta, con saldo incluido. */
export async function greet(
  key: string,
  language: keyof typeof GREETING,
  fetch: Fetch,
): Promise<string> {
  const message = await explain("no_credit", () =>
    connect(key, fetch).messages.create({
      model: MODEL,
      max_tokens: 2_000,
      output_config: { effort: "low" },
      messages: [{ role: "user", content: GREETING[language] }],
    }),
  );
  const text = message.content.flatMap((block) => (block.type === "text" ? [block.text] : []));
  if (text.length === 0) throw new ClaudeError("busy", message.stop_reason);
  return text.join("").trim();
}
