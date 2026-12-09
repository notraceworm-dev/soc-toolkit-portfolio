import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { beatAt } from "../lib/formations";

gsap.registerPlugin(ScrollTrigger);

export interface ConductorHandle {
  stop(): void;
}

/**
 * One scroll conductor for the whole film: a single GSAP timeline scrubbed by
 * one ScrollTrigger. Lenis smooths the wheel on desktop only; native scroll,
 * keyboard paging and the scrollbar keep working.
 */
export function startConductor(
  film: HTMLElement,
  onProgress: (progress: number) => void,
  onBeat: (beat: number) => void,
): ConductorHandle {
  const state = { progress: 0 };
  const touch = window.matchMedia?.("(pointer: coarse)").matches ?? false;

  let lenis: Lenis | undefined;
  if (!touch) {
    lenis = new Lenis({
      lerp: 0.09,
      wheelMultiplier: 1,
      smoothWheel: true,
      autoRaf: true,
    });
    lenis.on("scroll", ScrollTrigger.update);
  }

  const timeline = gsap.timeline({
    scrollTrigger: {
      trigger: film,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.8,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        state.progress = self.progress;
        onProgress(state.progress);
        onBeat(beatAt(state.progress));
      },
    },
  });

  timeline.to(
    state,
    {
      progress: 1,
      ease: "none",
      onUpdate: () => onProgress(state.progress),
    },
    0,
  );

  const refresh = () => ScrollTrigger.refresh();
  window.addEventListener("load", refresh);

  return {
    stop() {
      window.removeEventListener("load", refresh);
      timeline.scrollTrigger?.kill();
      timeline.kill();
      lenis?.destroy();
    },
  };
}
