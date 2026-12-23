import "@fontsource-variable/atkinson-hyperlegible-next";
import "@fontsource-variable/bricolage-grotesque";
import "./styles.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { App } from "./app";
import { SessionGate } from "./session-gate";
import { SettingsProvider } from "./settings-context";

const root = document.getElementById("root");
if (!root) throw new Error("Falta el elemento #root en index.html");

createRoot(root).render(
  <StrictMode>
    <SettingsProvider>
      <SessionGate>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </SessionGate>
    </SettingsProvider>
  </StrictMode>,
);
