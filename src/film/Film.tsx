import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "./useReducedMotion";
import { NoiseBeat } from "./sections/NoiseBeat";
import { TriageBeat } from "./sections/TriageBeat";
import { IncidentBeat } from "./sections/IncidentBeat";
import { DetectionBeat } from "./sections/DetectionBeat";
import { ToolkitBeat } from "./sections/ToolkitBeat";
import { HandoffBeat } from "./sections/HandoffBeat";
import { PosterContext } from "./PosterContext";

type Mode = "poster" | "live";

function supportsWebGL2(): boolean {
  try {
    const probe = document.createElement("canvas");
    const context = probe.getContext("webgl2");
    if (!context) return false;
    context.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/**
 * The home-page film. All copy is DOM; three.js, GSAP and Lenis load lazily in
 * one chunk and only on a wide viewport with motion allowed and WebGL2 present.
 * Every other path gets the static posters.
 */
export function Film() {
  const reduced = useReducedMotion();
  const filmRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<Mode>("poster");
  const effectiveMode: Mode = reduced ? "poster" : mode;

  useEffect(() => {
    if (reduced) {
      return;
    }
    if (typeof window === "undefined" || window.innerWidth < 1024) return;
    if (!supportsWebGL2()) return;
    const canvas = canvasRef.current;
    const film = filmRef.current;
    if (!canvas || !film) return;

    let cancelled = false;
    let stop: (() => void) | undefined;
    let idleId: number | undefined;
    let usedIdle = false;

    const boot = () => {
      import("./startFilm")
        .then(({ startFilm }) => {
          if (cancelled) return;
          try {
            stop = startFilm({
              canvas,
              film,
              onFailure: () => setMode("poster"),
            });
            setMode("live");
          } catch {
            setMode("poster");
          }
        })
        .catch(() => {
          if (!cancelled) setMode("poster");
        });
    };

    if (typeof window.requestIdleCallback === "function") {
      usedIdle = true;
      idleId = window.requestIdleCallback(boot, { timeout: 1400 });
    } else {
      idleId = window.setTimeout(boot, 250);
    }

    return () => {
      cancelled = true;
      if (idleId !== undefined) {
        if (usedIdle && typeof window.cancelIdleCallback === "function") {
          window.cancelIdleCallback(idleId);
        } else {
          window.clearTimeout(idleId);
        }
      }
      stop?.();
    };
  }, [reduced]);

  return (
    <PosterContext.Provider value={effectiveMode === "poster"}>
      <div
        ref={filmRef}
        className={`film${effectiveMode === "live" ? " film--live" : ""}`}
        data-mode={effectiveMode}
      >
        <div className="film-stage" aria-hidden="true">
          <canvas ref={canvasRef} />
        </div>
        <div className="film-grain" aria-hidden="true" />
        <div className="film-main">
          <NoiseBeat />
          <TriageBeat />
          <IncidentBeat />
          <DetectionBeat />
          <ToolkitBeat />
          <HandoffBeat />
        </div>
      </div>
    </PosterContext.Provider>
  );
}
