import { useEffect } from "react";
import { AppShell } from "./components/AppShell";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { findApp } from "./content/apps";
import { profile } from "./content/profile";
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
    const site = `${profile.name} · ${profile.title}`;
    if (app) {
      document.title = `${app.name} · ${site}`;
      return;
    }
    const labels: Record<string, string> = {
      home: `${site} · SOC Toolkit`,
      toolkit: `Toolkit · ${site}`,
      experience: `Experience · ${site}`,
      contact: `Contact · ${site}`,
      "not-found": `Page not found · ${site}`,
    };
    document.title = labels[route.name] ?? site;
  }, [route]);

  return (
    <ErrorBoundary>
      <AppShell route={route}>
        <Page route={route} />
      </AppShell>
    </ErrorBoundary>
  );
}
