import { Link, Route, Routes } from "react-router";
import { ExamsPage } from "./exams/exams-page";
import { NewExamPage } from "./exams/new-exam-page";
import { ConfigureWidgetPage } from "./home/configure-widget-page";
import { HomePage } from "./home/home-page";
import { WidgetsPage } from "./home/widgets-page";
import { NewRoutePage } from "./learning/new-route-page";
import { RoutePage } from "./learning/route-page";
import { MaterialsPage } from "./materials/materials-page";
import { MorePage } from "./more/more-page";
import { NotificationsPage } from "./notifications/notifications-page";
import { ProgressPage } from "./progress/progress-page";
import { useSettings } from "./settings-context";
import { SettingsPage } from "./settings-page";
import { Page } from "./shell/page";
import { Shell } from "./shell/shell";
import { ShopPage } from "./shop/shop-page";
import { SessionPage } from "./study/session-page";
import { SummaryPage } from "./study/summary-page";

export function App() {
  return (
    <Routes>
      {/* Pantallas a pantalla completa, sin menú, como en el diseño. */}
      <Route path="/sesion" element={<SessionPage />} />
      <Route path="/sesion/fin" element={<SummaryPage />} />
      <Route path="/widgets" element={<WidgetsPage />} />
      <Route path="/widgets/configurar" element={<ConfigureWidgetPage />} />
      <Route element={<Shell />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/rutas" element={<RoutePage />} />
        <Route path="/rutas/nueva" element={<NewRoutePage />} />
        <Route path="/materiales" element={<MaterialsPage />} />
        <Route path="/examenes" element={<ExamsPage />} />
        <Route path="/examenes/nuevo" element={<NewExamPage />} />
        <Route path="/progreso" element={<ProgressPage />} />
        <Route path="/tienda" element={<ShopPage />} />
        <Route path="/ajustes" element={<SettingsPage />} />
        <Route path="/notificaciones" element={<NotificationsPage />} />
        <Route path="/mas" element={<MorePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

function NotFoundPage() {
  const { t } = useSettings();
  return (
    <Page title={t("notFound.title")}>
      <p>{t("notFound.body")}</p>
      <Link to="/">{t("notFound.back")}</Link>
    </Page>
  );
}
