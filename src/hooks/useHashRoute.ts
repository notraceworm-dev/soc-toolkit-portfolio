import { useEffect, useState } from "react";
import { parseRoute, type Route } from "../lib/route";

function readRoute(): Route {
  if (typeof window === "undefined") return { name: "home" };
  return parseRoute(window.location.hash);
}

/** Keeps the app in sync with the URL hash and scrolls to the top on navigation. */
export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(readRoute);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(readRoute());
      window.scrollTo({ top: 0, behavior: "auto" });
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  return route;
}
