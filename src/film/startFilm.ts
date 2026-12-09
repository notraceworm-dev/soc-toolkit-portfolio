import { startConductor } from "./conductor";
import { createField } from "./field/renderer";

export interface StartFilmOptions {
  canvas: HTMLCanvasElement;
  film: HTMLElement;
  onBeat?: (beat: number) => void;
  onFailure?: () => void;
}

/**
 * Lazy entry point for everything heavy: three.js, GSAP/ScrollTrigger and Lenis
 * live only in this chunk, so the first paint is the DOM hero.
 */
export function startFilm(options: StartFilmOptions): () => void {
  const field = createField(options.canvas, { onFailure: options.onFailure });
  const conductor = startConductor(options.film, (progress) => field.setProgress(progress), options.onBeat ?? (() => {}));
  return () => {
    conductor.stop();
    field.dispose();
  };
}
