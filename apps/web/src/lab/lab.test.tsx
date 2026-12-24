// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "../app";
import { SessionContext } from "../session-context";
import { SettingsProvider } from "../settings-context";

const fetchMock = vi.fn<typeof fetch>();

function open(path: string) {
  return render(
    <SettingsProvider>
      <SessionContext value={{ user: { name: "Ana" }, signOut: null }}>
        <MemoryRouter initialEntries={[path]}>
          <App />
        </MemoryRouter>
      </SessionContext>
    </SettingsProvider>,
  );
}

const click = (name: string) => userEvent.click(screen.getByRole("button", { name }));

/** Las celdas del último intento: resultado, pista, confianza y tiempo. */
function lastAttempt() {
  const row = within(screen.getByRole("table")).getAllByRole("row")[1] as HTMLElement;
  return within(row)
    .getAllByRole("cell")
    .map((cell) => cell.textContent?.replace(/\s/g, " "));
}

beforeEach(() => {
  localStorage.clear();
  fetchMock.mockReset();
  fetchMock.mockImplementation(async () => Response.json({ status: "ok" }));
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(navigator, "languages", "get").mockReturnValue(["es-AR"]);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Laboratorio", () => {
  it("lista las funciones y abre una sola", async () => {
    open("/laboratorio");
    expect(screen.getByText("Crucigrama")).toBeTruthy();
    await userEvent.click(screen.getByRole("link", { name: /Tarjetas/ }));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Tarjetas");
    expect(screen.queryByText("Crucigrama")).toBeNull();
  });

  it("no ofrece una función que todavía no existe", () => {
    open("/laboratorio/crossword");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Esta página no existe");
  });

  it("no guarda nada: ni en el servidor ni al salir", async () => {
    open("/laboratorio/flashcard");
    await click("Mostrar la respuesta");
    await click("Bien");
    expect(screen.getByRole("table")).toBeTruthy();
    expect(new Set(fetchMock.mock.calls.map(([url]) => url))).toEqual(new Set(["/api/health"]));

    await userEvent.click(screen.getByRole("link", { name: "Volver al Laboratorio" }));
    await userEvent.click(screen.getByRole("link", { name: /Tarjetas/ }));
    expect(screen.queryByRole("table")).toBeNull();
  });

  it("registra la pista y la confianza de una tarjeta", async () => {
    open("/laboratorio/flashcard");
    expect(screen.queryByText(/Produce la mayor parte/)).toBeNull();
    await click("Pedir una pista");
    await userEvent.click(screen.getByRole("radio", { name: "Mucho" }));
    await click("Mostrar la respuesta");
    expect(screen.getByText(/Produce la mayor parte/)).toBeTruthy();
    expect(screen.queryByRole("radio", { name: "Mucho" })).toBeNull();
    await click("No la sabía");
    expect(lastAttempt().slice(0, 3)).toEqual(["0 %", "Sí", "Mucho"]);
  });

  it("corrige una opción múltiple y deja probar otra vez", async () => {
    open("/laboratorio/multipleChoice");
    await userEvent.click(screen.getByRole("radio", { name: "Saturno" }));
    await click("Comprobar");
    expect(screen.getByText("Todavía no")).toBeTruthy();
    expect(screen.getByText(/Es el segundo/)).toBeTruthy();

    await click("Probar otra vez");
    expect(screen.queryByText("Todavía no")).toBeNull();
    await userEvent.click(screen.getByRole("radio", { name: "Júpiter" }));
    await click("Comprobar");
    expect(lastAttempt()[0]).toBe("100 %");
  });

  it("acepta varias respuestas y da puntaje parcial", async () => {
    open("/laboratorio/multipleChoice");
    await userEvent.click(within(screen.getByRole("group", { name: "Ejemplo" })).getByText("2"));
    await userEvent.click(screen.getByRole("checkbox", { name: "11" }));
    await click("Comprobar");
    expect(screen.getByText("Correcto en parte")).toBeTruthy();
    expect(lastAttempt()[0]).toBe("50 %");
  });

  it("completa espacios y señala una tilde sin contarla como error", async () => {
    open("/laboratorio/fillBlanks");
    await userEvent.type(screen.getByLabelText("Espacio 1"), "co2");
    await userEvent.type(screen.getByLabelText("Espacio 2"), "oxigeno");
    await userEvent.type(screen.getByLabelText("Espacio 3"), "respiración{Enter}");
    expect(screen.getByText("revisa la tilde")).toBeTruthy();
    expect(screen.getByText("fotosíntesis")).toBeTruthy();
    expect(lastAttempt()[0]).toBe("67 %");

    await click("Borrar las pruebas");
    expect(screen.queryByRole("table")).toBeNull();
  });
});
