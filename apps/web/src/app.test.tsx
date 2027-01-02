// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./app";
import { DataContext, emptyData, type Session, type StudyData } from "./data";
import { widgetIds } from "./home/widgets";
import { SessionContext } from "./session-context";
import { SettingsProvider } from "./settings-context";
import { ToastProvider } from "./ui/toast";

const fetchMock = vi.fn<typeof fetch>();

function open(
  path = "/",
  signOut: (() => Promise<boolean>) | null = null,
  data: Partial<StudyData> = {},
) {
  return render(
    <SettingsProvider>
      <ToastProvider>
        <SessionContext value={{ user: { name: "Ana" }, signOut }}>
          <DataContext value={{ ...emptyData, ...data }}>
            <MemoryRouter initialEntries={[path]}>
              <App />
            </MemoryRouter>
          </DataContext>
        </SessionContext>
      </ToastProvider>
    </SettingsProvider>,
  );
}

const title = () => screen.getByRole("heading", { level: 1 }).textContent;
const click = (role: "button" | "link" | "radio", name: string | RegExp) =>
  userEvent.click(screen.getByRole(role, { name }));

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(navigator, "languages", "get").mockReturnValue(["es-AR"]);
  fetchMock.mockImplementation(async () => Response.json({ status: "ok" }));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Inicio y menú", () => {
  it("saluda y muestra los widgets iniciales de la computadora", () => {
    open();
    expect(title()).toBe("Hola, ¿arrancamos?");
    for (const name of ["Sesión rápida", "Próximo examen", "Clima", "Música"]) {
      expect(screen.getByRole("article", { name })).toBeTruthy();
    }
    expect(screen.queryByRole("article", { name: "Palabra del día en inglés" })).toBeNull();
  });

  it("saluda con el nombre de la cuenta si hubo que entrar", () => {
    open("/", async () => true);
    expect(title()).toBe("Hola, Ana. ¿Arrancamos?");
  });

  it("lleva a cada pantalla desde el menú", async () => {
    open();
    const menu = screen.getByRole("navigation", { name: "Principal" });
    for (const [link, heading] of [
      ["Rutas", "Rutas"],
      ["Materiales", "Materiales"],
      ["Exámenes", "Exámenes"],
      ["Progreso", "Progreso"],
      ["Tienda", "Tienda"],
      ["Ajustes", "Ajustes"],
      ["Más", "Más"],
    ] as const) {
      await userEvent.click(within(menu).getByRole("link", { name: link }));
      expect(title()).toBe(heading);
    }
  });

  it("solo avisa del servidor cuando no responde", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("sin red"));
    open();
    await userEvent.click(await screen.findByRole("button", { name: "Reintentar" }));
    expect(screen.queryByText("Sin conexión con el servidor")).toBeNull();
  });

  it("abre el asistente y lo cierra con Esc", async () => {
    open();
    await click("button", "Abrir el asistente");
    await userEvent.type(
      screen.getByRole("textbox", { name: "Mensaje para el asistente" }),
      "Hola",
    );
    await click("button", "Enviar");
    expect(screen.getByText(/por ahora no puedo responder/)).toBeTruthy();
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("explica que una página no existe", () => {
    open("/no-existe");
    expect(title()).toBe("Esta página no existe");
  });
});

describe("Widgets", () => {
  it("guarda lo que se agrega, y cancelar no cambia nada", async () => {
    open("/widgets");
    await click("button", "Agregar Palabra del día en inglés");
    await click("button", "Cancelar");
    expect(screen.queryByRole("article", { name: "Palabra del día en inglés" })).toBeNull();

    await click("link", "Editar widgets");
    await click("button", "Agregar Palabra del día en inglés");
    await click("button", "Guardar");
    expect(screen.getByRole("article", { name: "Palabra del día en inglés" })).toBeTruthy();
  });

  it("ordena sin arrastrar", async () => {
    open("/widgets");
    await click("button", "Ordenar");
    await click("button", "Bajar Sesión rápida");
    await click("button", "Guardar");
    const names = screen.getAllByRole("article").map((card) => card.getAttribute("aria-label"));
    expect(names.slice(0, 2)).toEqual(["Próximo examen", "Sesión rápida"]);
  });

  it("abre con los widgets iniciales si lo guardado está dañado", () => {
    localStorage.setItem("retenia.widgets", "{roto");
    open();
    expect(screen.getByRole("article", { name: "Sesión rápida" })).toBeTruthy();
  });
});

const session: Session = {
  topic: "Derivadas",
  source: "Apuntes",
  questions: [
    {
      text: "¿Cuál es la derivada de x³?",
      options: ["x²", "3x²"],
      answer: 1,
      hint: "Fijate qué pasa con el exponente.",
      explanation: "El exponente baja multiplicando.",
    },
    {
      text: "¿Y la de una constante?",
      options: ["0", "1"],
      answer: 0,
      hint: "Una constante no cambia.",
      explanation: "No hay cambio que medir.",
    },
  ],
  result: { exercises: 12, withoutHelp: 9, reviewsOnTime: 12, errorsFixed: 1, errors: 3 },
  changes: [{ concept: "Derivadas", before: "inProgress", now: "mastered", days: 3 }],
};

describe("Sin datos todavía", () => {
  it("no inventa nada en el encabezado ni en los widgets", () => {
    localStorage.setItem("retenia.widgets", JSON.stringify({ desktop: widgetIds }));
    open();
    expect(screen.getByRole("link", { name: "0 Neurobits" })).toBeTruthy();
    expect(screen.getByTitle("Racha: 0 días")).toBeTruthy();
    for (const [name, text] of [
      ["Sesión rápida", "Elegí un tema y armá tu primera ruta."],
      ["Próximo examen", "¿Tenés un examen en vista? Cargalo y Retenia te arma el plan."],
      ["Clima", "Todavía no hay datos del clima."],
      ["Recordatorios y tareas", "Anotá acá lo que no querés olvidar."],
      ["Música", "No hay música."],
      ["Palabra del día en inglés", "Todavía no hay palabra del día."],
    ] as const) {
      expect(within(screen.getByRole("article", { name })).getByText(text)).toBeTruthy();
    }
    expect(document.body.textContent).not.toMatch(/NaN|Infinity|undefined/);
  });

  it.each([
    ["/rutas", "Elegí un tema y armá tu primera ruta."],
    ["/materiales", "Subí tu primer material: un PDF, un video, lo que ya usás."],
    ["/examenes", "¿Tenés un examen en vista? Cargalo y Retenia te arma el plan."],
    ["/progreso", "Acá vas a ver crecer cada concepto que aprendas."],
    ["/progreso?vista=mapa", "Acá vas a ver crecer cada concepto que aprendas."],
    [
      "/progreso?vista=errores",
      "Por ahora no hay errores para repasar. Si aparece alguno, lo practicás desde acá.",
    ],
    ["/tienda", "Ganás Neurobits al repasar a tiempo y al corregir errores."],
    ["/notificaciones", "Todo tranquilo por acá, no hay avisos nuevos."],
    ["/sesion", "Tu primera práctica empieza con una ruta. Creala desde Rutas."],
    ["/sesion/fin", "Tu primera práctica empieza con una ruta. Creala desde Rutas."],
  ])("%s dice que todavía está vacía", (path, text) => {
    open(path);
    expect(screen.getByText(text)).toBeTruthy();
  });

  it("empieza un examen en blanco", () => {
    open("/examenes/nuevo");
    const name = screen.getByRole("textbox", { name: "Nombre" }) as HTMLInputElement;
    expect(name.value).toBe("");
    expect(screen.queryByRole("button", { pressed: true })).toBeNull();
  });
});

describe("Sesión de estudio", () => {
  it("deja reintentar tras un error y termina con el resumen", async () => {
    open("/sesion", null, { session });
    await click("button", "x²");
    expect(screen.getByText(/Fijate qué pasa con el exponente/)).toBeTruthy();
    await click("button", "Probar de nuevo");
    await click("button", /^3x²/);
    await click("button", "Continuar");
    await click("button", /^0/);
    await click("button", "Ver cómo me fue");
    expect(title()).toBe("¡Sesión completa!");
    expect(screen.getByText("+14")).toBeTruthy();
  });
});

describe("Tienda", () => {
  it("avisa cuánto falta para el protector", async () => {
    open("/tienda", null, { neurobits: 40 });
    await click("button", "Comprar por 100");
    expect(screen.getByText("Con 60 Neurobits más, el protector es tuyo.")).toBeTruthy();
  });

  it("no deja pasar el máximo de protectores", async () => {
    open("/tienda", null, { neurobits: 500, protectors: 2 });
    await click("button", "Comprar por 100");
    expect(screen.getByText(/tenés el máximo de protectores/)).toBeTruthy();
  });
});

describe("Ajustes", () => {
  it("cambia de idioma y lo recuerda al volver a abrir", async () => {
    const first = open("/ajustes");
    await click("radio", "English");
    expect(title()).toBe("Settings");
    expect(document.documentElement.lang).toBe("en");
    expect(document.title).toBe("Settings · Retenia");

    first.unmount();
    open();
    expect(screen.getByRole("link", { name: "Home" })).toBeTruthy();
  });

  it("aplica el tema y el tamaño del texto", async () => {
    open("/ajustes");
    await click("radio", "Oscuro");
    await click("radio", "Más grande");
    expect(document.documentElement.dataset).toMatchObject({ theme: "dark", textSize: "larger" });
  });

  it("oculta la racha y la tienda si se apagan las recompensas", async () => {
    open("/ajustes");
    await click("switch" as "button", "Mostrar racha, Neurobits y tienda");
    expect(screen.queryByRole("link", { name: "Tienda" })).toBeNull();
  });

  it("solo ofrece cerrar sesión si hubo que entrar", () => {
    open("/ajustes");
    expect(screen.queryByText("Cerrar sesión")).toBeNull();
    cleanup();
    open("/ajustes", async () => true);
    expect(screen.getByRole("button", { name: "Cerrar sesión" })).toBeTruthy();
  });
});

describe("Marcador", () => {
  const board = () => screen.getByRole("region", { name: "Tu marcador" });
  // El miércoles 6 de enero de 2027.
  const wednesday = new Date(2027, 0, 6, 12);
  // La semana anterior entera (20 repasos) y de lunes a miércoles de esta (13).
  const active = {
    streakDays: 3,
    bestStreakDays: 8,
    daysThisWeek: 2,
    studiedToday: true,
    reviewsPerDay: [5, 0, 4, 6, 0, 3, 2, 8, 1, 4],
    progress: { ...emptyData.progress, totals: { mastered: 3, inProgress: 0, review: 0, new: 0 } },
  };

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(wednesday);
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("invita a empezar cuando todavía no hay actividad", () => {
    open();
    expect(within(board()).getByRole("heading", { name: "Todo listo para arrancar" })).toBeTruthy();
    expect(within(board()).getByRole("heading", { name: "Semilla" })).toBeTruthy();
    expect(within(board()).getByText("Esta semana ponés la marca a superar.")).toBeTruthy();
    expect(within(board()).getByRole("link", { name: "Crear mi primera ruta" })).toBeTruthy();
  });

  it("muestra el semáforo, el nivel y cuánto falta para ganarle a la semana pasada", () => {
    open("/", null, active);
    const score = within(board());
    expect(score.getByRole("heading", { name: "Vas al día" })).toBeTruthy();
    expect(score.getByText(/meta de la semana: 3\./)).toBeTruthy();
    expect(score.getByRole("heading", { name: "Brote" })).toBeTruthy();
    expect(score.getByText("Conceptos dominados: 3 de 5 para llegar a Planta.")).toBeTruthy();
    expect(score.getByText("Repasos para pasar al frente: 8.")).toBeTruthy();
    expect(score.getByText("Tu racha récord: 8 días")).toBeTruthy();
  });

  it("avisa cuando ya no queda margen para la meta", () => {
    // El viernes, con 2 de 5 días y hoy ya hecho, quedan 2 días para los 3 que faltan.
    vi.setSystemTime(new Date(2027, 0, 8, 12));
    open("/", null, active);
    expect(
      within(board()).getByRole("heading", { name: "Cada día cuenta esta semana" }),
    ).toBeTruthy();
  });

  it("acompaña en las demás pantallas", () => {
    for (const path of ["/rutas", "/materiales", "/progreso", "/ajustes"]) {
      open(path, null, { ...active, pendingReviews: 4 });
      const heading = within(board()).getByRole("heading", { name: "Buen momento para repasar" });
      expect(heading).toBeTruthy();
      cleanup();
    }
  });

  it("no muestra carrera ni racha si se apagan las recompensas", () => {
    localStorage.setItem("retenia.settings", JSON.stringify({ rewards: false }));
    open("/", null, active);
    expect(within(board()).getByRole("heading", { name: "Brote" })).toBeTruthy();
    expect(within(board()).queryByText(/semana pasada|racha/)).toBeNull();
  });
});
