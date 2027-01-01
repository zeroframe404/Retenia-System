// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./app";
import { DemoProvider } from "./demo/demo-context";
import { SessionContext } from "./session-context";
import { SettingsProvider } from "./settings-context";
import { ToastProvider } from "./ui/toast";

const fetchMock = vi.fn<typeof fetch>();

function open(path = "/", signOut: (() => Promise<boolean>) | null = null) {
  return render(
    <SettingsProvider>
      <ToastProvider>
        <SessionContext value={{ user: { name: "Ana" }, signOut }}>
          <DemoProvider>
            <MemoryRouter initialEntries={[path]}>
              <App />
            </MemoryRouter>
          </DemoProvider>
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
    expect(title()).toBe("Hola, Thomi");
    for (const name of ["Sesión rápida", "Próximo examen", "Clima", "Música"]) {
      expect(screen.getByRole("article", { name })).toBeTruthy();
    }
    expect(screen.queryByRole("article", { name: "Palabra del día en inglés" })).toBeNull();
  });

  it("saluda con el nombre de la cuenta si hubo que entrar", () => {
    open("/", async () => true);
    expect(title()).toBe("Hola, Ana");
  });

  it("lleva a cada pantalla desde el menú", async () => {
    open();
    const menu = screen.getByRole("navigation", { name: "Principal" });
    for (const [link, heading] of [
      ["Rutas", "Cálculo I"],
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
    expect(screen.getByText(/todavía no puedo responder/)).toBeTruthy();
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

describe("Sesión de estudio", () => {
  it("deja reintentar tras un error y termina con el resumen", async () => {
    open("/sesion");
    await click("button", "x²");
    expect(screen.getByText(/Fijate qué pasa con el exponente/)).toBeTruthy();
    await click("button", "Probar de nuevo");
    await click("button", /^3x²/);
    await click("button", "Continuar");
    await click("button", /^0/);
    await click("button", "Terminar sesión");
    expect(title()).toBe("Sesión terminada");
    expect(screen.getByText("+14")).toBeTruthy();
  });
});

describe("Tienda", () => {
  it("compra el protector una vez y descuenta los Neurobits", async () => {
    open("/tienda");
    await click("button", "Comprar por 100");
    expect(screen.getByRole("link", { name: "140 Neurobits" })).toBeTruthy();
    await click("button", "Comprar por 100");
    expect(screen.getByText("Ya tienes el máximo de protectores.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "140 Neurobits" })).toBeTruthy();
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
