// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AiKeySection } from "./ai-key-section";
import { SettingsProvider } from "./settings-context";

const fetchMock = vi.fn<typeof fetch>();
const saved = { key: { ending: "WXYZ" } };

function open(first: object = { key: null }) {
  fetchMock.mockResolvedValueOnce(Response.json(first));
  return render(
    <SettingsProvider>
      <AiKeySection />
    </SettingsProvider>,
  );
}

const click = async (name: string) => userEvent.click(await screen.findByRole("button", { name }));

beforeEach(() => {
  localStorage.clear();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(navigator, "languages", "get").mockReturnValue(["es-AR"]);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("AiKeySection", () => {
  it("guarda la clave y deja de mostrar el formulario", async () => {
    open();
    const input = (await screen.findByLabelText("Clave de Anthropic")) as HTMLInputElement;
    expect(input.type).toBe("password");
    await userEvent.type(input, "sk-ant-WXYZ");
    fetchMock.mockResolvedValueOnce(Response.json(saved));
    await click("Guardar la clave");
    expect(await screen.findByText("…WXYZ")).toBeTruthy();
    expect(screen.queryByLabelText("Clave de Anthropic")).toBeNull();
    const [url, init] = fetchMock.mock.lastCall ?? [];
    expect([url, init?.method, init?.body]).toEqual([
      "/api/ai/key",
      "PUT",
      JSON.stringify({ key: "sk-ant-WXYZ" }),
    ]);
  });

  it("explica por qué no sirvió y conserva lo escrito", async () => {
    open();
    const input = (await screen.findByLabelText("Clave de Anthropic")) as HTMLInputElement;
    await userEvent.type(input, "sk-ant-mala");
    fetchMock.mockResolvedValueOnce(Response.json({ error: "invalid_key" }, { status: 422 }));
    await click("Guardar la clave");
    expect((await screen.findByRole("alert")).textContent).toContain("no reconoce esta clave");
    expect(input.value).toBe("sk-ant-mala");
  });

  it("prueba la clave y muestra la respuesta de Claude", async () => {
    open(saved);
    fetchMock.mockResolvedValueOnce(Response.json({ reply: "¡Hola!" }));
    await click("Probar con Claude");
    expect(await screen.findByText("¡Hola!", { exact: false })).toBeTruthy();
  });

  it("pide confirmación antes de quitarla", async () => {
    open(saved);
    await click("Quitar");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    fetchMock.mockResolvedValueOnce(Response.json({ key: null }));
    await click("Sí, quitarla");
    expect(await screen.findByLabelText("Clave de Anthropic")).toBeTruthy();
    expect(fetchMock.mock.lastCall?.[1]?.method).toBe("DELETE");
  });

  it("no ofrece cargar otra si no pudo saber si ya hay una", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("sin red"));
    open(saved);
    expect(await screen.findByText("No se pudo saber si hay una clave guardada.")).toBeTruthy();
    expect(screen.queryByLabelText("Clave de Anthropic")).toBeNull();
    await click("Reintentar");
    expect(await screen.findByText("…WXYZ")).toBeTruthy();
  });
});
