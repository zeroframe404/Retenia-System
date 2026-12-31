import { createContext, type ReactNode, use, useState } from "react";
import { protector, summary } from "./data";

interface DemoState {
  neurobits: number;
  protectors: number;
}

interface DemoContextValue extends DemoState {
  /** Devuelve cuántos Neurobits faltan; 0 significa que la compra se hizo. */
  buyProtector: () => number;
}

const DemoContext = createContext<DemoContextValue | null>(null);

/** Saldo de ejemplo, compartido entre el encabezado y la tienda. Se pierde al recargar. */
export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>({
    neurobits: summary.neurobits,
    protectors: protector.owned,
  });

  const buyProtector = () => {
    const missing = Math.max(0, protector.price - state.neurobits);
    if (missing === 0 && state.protectors < protector.max) {
      setState({
        neurobits: state.neurobits - protector.price,
        protectors: state.protectors + 1,
      });
    }
    return missing;
  };

  return <DemoContext value={{ ...state, buyProtector }}>{children}</DemoContext>;
}

export function useDemo(): DemoContextValue {
  const value = use(DemoContext);
  if (!value) throw new Error("useDemo necesita estar dentro de DemoProvider");
  return value;
}
