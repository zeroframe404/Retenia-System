import "@fontsource-variable/lexend";
import "@fontsource-variable/bricolage-grotesque";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/shell.css";
import "./styles/home.css";
import "./styles/study.css";
import "./styles/screens.css";
import "./styles/score.css";
import "./styles/color.css";
import "./styles/sheet.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { App } from "./app";
import { SessionGate } from "./session-gate";
import { SettingsProvider } from "./settings-context";
import { ToastProvider } from "./ui/toast";

const root = document.getElementById("root");
if (!root) throw new Error("Falta el elemento #root en index.html");

createRoot(root).render(
  <StrictMode>
    <SettingsProvider>
      <ToastProvider>
        <BrowserRouter>
          <SessionGate>
            <App />
          </SessionGate>
        </BrowserRouter>
      </ToastProvider>
    </SettingsProvider>
  </StrictMode>,
);
