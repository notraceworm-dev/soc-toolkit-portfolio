import { useEffect } from "react";
import { AppShell } from "./components/AppShell";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { findApp } from "./content/apps";
import type { Route } from "./lib/route";
import { useHashRoute } from "./hooks/useHashRoute";
import { HomePage } from "./pages/HomePage";
import { ToolkitPage } from "./pages/ToolkitPage";
import { AppDetailPage } from "./pages/AppDetailPage";
import { ExperiencePage } from "./pages/ExperiencePage";
import { ContactPage } from "./pages/ContactPage";
import { NotFoundPage } from "./pages/NotFoundPage";

function Page({ route }: { route: Route }) {
  switch (route.name) {
    case "home":
      return <HomePage />;
    case "toolkit":
      return <ToolkitPage />;
    case "experience":
      return <ExperiencePage />;
    case "contact":
      return <ContactPage />;
    case "app": {
      const app = findApp(route.slug);
      return app ? <AppDetailPage app={app} /> : <NotFoundPage path={`/apps/${route.slug}`} />;
    }
    default:
      return <NotFoundPage path={route.path} />;
  }
}

export function App() {
  const route = useHashRoute();

  useEffect(() => {
    const app = route.name === "app" ? findApp(route.slug) : undefined;
    if (app) {
      document.title = `${app.name} · SOC Analyst Portfolio`;
      return;
    }
    const labels: Record<string, string> = {
      home: "SOC Analyst Portfolio · SOC Toolkit",
      toolkit: "Toolkit · SOC Analyst Portfolio",
      experience: "Experience · SOC Analyst Portfolio",
      contact: "Contact · SOC Analyst Portfolio",
      "not-found": "Page not found · SOC Analyst Portfolio",
    };
    document.title = labels[route.name] ?? "SOC Analyst Portfolio";
  }, [route]);

  return (
    <ErrorBoundary>
      <AppShell route={route}>
        <Page route={route} />
      </AppShell>
    </ErrorBoundary>
  );
}
