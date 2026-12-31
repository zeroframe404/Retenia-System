import { useNavigate, useSearchParams } from "react-router";
import { ConfigureWidget } from "./configure-widget";

export function ConfigureWidgetPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const widget = params.get("widget") === "clock" ? "clock" : "weather";
  return <ConfigureWidget widget={widget} onBack={() => navigate("/")} />;
}
