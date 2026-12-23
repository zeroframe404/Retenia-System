// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useSession } from "./session-context";
import { SessionGate } from "./session-gate";
import { SettingsProvider } from "./settings-context";

const fetchMock = vi.fn<typeof fetch>();

function answer(status: number, body?: unknown) {
  fetchMock.mockImplementationOnce(async () =>
    body === undefined ? new Response(null, { status }) : Response.json(body, { status }),
  );
}

function Private() {
  const { user, signOut } = useSession();
  return (
    <button type="button" onClick={() => signOut?.()}>
      {signOut ? "Privado" : "Local"} de {user.name}
    </button>
  );
}

function open() {
  render(
    <SettingsProvider>
      <SessionGate>
        <Private />
      </SessionGate>
    </SettingsProvider>,
  );
}

async function fillAndSubmit() {
  await userEvent.type(await screen.findByLabelText("Nombre"), "Ana");
  await userEvent.type(screen.getByLabelText("Clave"), "clave larga y segura");
  await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
}

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(navigator, "languages", "get").mockReturnValue(["es"]);
});

afterEach(() => {
  cleanup();
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("SessionGate", () => {
  it("pide entrar, abre la app y vuelve a pedirlo al salir", async () => {
    answer(401, { error: "no_session" });
    open();
    answer(200, { user: { name: "Ana" } });
    await fillAndSubmit();
    const init = fetchMock.mock.lastCall?.[1];
    expect(init?.method).toBe("POST");
    expect(JSON.parse(String(init?.body))).toEqual({
      name: "Ana",
      password: "clave larga y segura",
    });

    answer(204);
    await userEvent.click(await screen.findByRole("button", { name: "Privado de Ana" }));
    expect(await screen.findByLabelText("Clave")).toBeTruthy();
    expect(screen.queryByText("Privado de Ana")).toBeNull();
  });

  it("entra directo si la sesión sigue abierta", async () => {
    answer(200, { user: { name: "Ana" } });
    open();
    expect(await screen.findByText("Privado de Ana")).toBeTruthy();
  });

  it("en el uso local abre sin sesión que cerrar", async () => {
    answer(200, { user: { name: "Retenia" }, local: true });
    open();
    expect(await screen.findByText("Local de Retenia")).toBeTruthy();
  });

  it.each([
    [401, "El nombre o la clave no coinciden."],
    [429, /Demasiados intentos/],
    [500, /el servidor no responde bien/],
  ])("explica el error %i y deja volver a probar", async (status, message) => {
    answer(401, { error: "no_session" });
    open();
    answer(status, { error: "x" });
    await fillAndSubmit();
    expect((await screen.findByRole("alert")).textContent).toMatch(message);
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Entrar" }).disabled).toBe(false);
  });

  it("explica cómo crear la cuenta si todavía no existe", async () => {
    answer(401, { error: "no_account" });
    open();
    expect(await screen.findByText("npm run account:create")).toBeTruthy();
    answer(401, { error: "no_session" });
    await userEvent.click(screen.getByRole("button", { name: "Ya la creé" }));
    expect(await screen.findByLabelText("Clave")).toBeTruthy();
  });

  it("no abre la app si el servidor falla, y permite reintentar", async () => {
    answer(500, { error: "internal" });
    open();
    answer(200, { user: { name: "Ana" } });
    await userEvent.click(await screen.findByRole("button", { name: "Reintentar" }));
    expect(await screen.findByText("Privado de Ana")).toBeTruthy();
  });
});
