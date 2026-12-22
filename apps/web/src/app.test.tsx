// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./app";
import { SessionContext } from "./session-context";
import { SettingsProvider } from "./settings-context";

const fetchMock = vi.fn<typeof fetch>();

function open(path = "/") {
  return render(
    <SettingsProvider>
      <SessionContext value={{ user: { name: "Ana" }, signOut: async () => true }}>
        <MemoryRouter initialEntries={[path]}>
          <App />
        </MemoryRouter>
      </SessionContext>
    </SettingsProvider>,
  );
}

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

describe("App", () => {
  it("muestra el inicio y confirma la conexión con el servidor", async () => {
    open();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("Todavía no hay nada");
    expect(await screen.findByText("Servidor conectado")).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith("/api/health", expect.anything());
  });

  it("avisa si el servidor no responde y permite reintentar", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("sin red"));
    open();
    await userEvent.click(await screen.findByRole("button", { name: "Reintentar" }));
    expect(await screen.findByText("Servidor conectado")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Reintentar" })).toBeNull();
  });

  it("distingue una base de datos caída de un servidor caído", async () => {
    fetchMock.mockImplementation(async () =>
      Response.json({ status: "no_database" }, { status: 503 }),
    );
    open();
    expect(await screen.findByText("La base de datos no responde")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeTruthy();
  });

  it("no da por buena una respuesta que no sea de Retenia", async () => {
    fetchMock.mockImplementation(async () => new Response("<html></html>"));
    open();
    expect(await screen.findByText("Sin conexión con el servidor")).toBeTruthy();
  });

  it("cambia de idioma en ajustes y lo recuerda al volver a abrir", async () => {
    const first = open();
    await userEvent.click(screen.getByRole("link", { name: "Ajustes" }));
    await userEvent.click(screen.getByRole("radio", { name: "English" }));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Settings");
    expect(document.documentElement.lang).toBe("en");
    expect(document.title).toBe("Settings · Retenia");

    first.unmount();
    open();
    expect(screen.getByRole("link", { name: "Home" })).toBeTruthy();
  });

  it("aplica el tema y el tamaño del texto", async () => {
    open("/ajustes");
    await userEvent.click(screen.getByRole("radio", { name: "Oscuro" }));
    await userEvent.click(screen.getByRole("radio", { name: "Muy grande" }));
    expect(document.documentElement.dataset).toMatchObject({ theme: "dark", textSize: "larger" });
  });

  it("explica que una página no existe", () => {
    open("/no-existe");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Esta página no existe");
  });
});
