import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import {
  beatPosition,
  sectionScrollCentres,
  type SectionRect,
} from "../lib/filmMath";

gsap.registerPlugin(ScrollTrigger);

export interface ConductorHandle {
  stop(): void;
}

/**
 * One scroll conductor for the whole film: a single GSAP timeline scrubbed by
 * one ScrollTrigger. The field is not driven by ScrollTrigger's normalised
 * progress; instead, the real section offsets are measured and converted into a
 * continuous beat position f (0..5), so f = i exactly when section i's centre
 * is at the viewport centre. Lenis smooths the wheel on desktop only.
 */
export function startConductor(
  film: HTMLElement,
  onBeatPosition: (beatPosition: number) => void,
): ConductorHandle {
  const state = { progress: 0 };
  const sections = Array.from(film.querySelectorAll<HTMLElement>(".beat"));
  const touch = window.matchMedia?.("(pointer: coarse)").matches ?? false;
  let centres: number[] = [];

  const maxScroll = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

  const measure = () => {
    const rects: SectionRect[] = sections.map((section) => {
      const rect = section.getBoundingClientRect();
      return { top: rect.top + window.scrollY, height: rect.height };
    });
    centres = sectionScrollCentres(rects, window.innerHeight, maxScroll());
  };

  const emit = () => {
    if (centres.length === 0) measure();
    onBeatPosition(beatPosition(window.scrollY, centres));
  };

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
      onRefresh: () => {
        measure();
        emit();
      },
      onUpdate: () => emit(),
    },
  });

  timeline.to(
    state,
    {
      progress: 1,
      ease: "none",
      onUpdate: emit,
    },
    0,
  );

  const onResize = () => {
    measure();
    emit();
  };
  const onLoad = () => {
    measure();
    emit();
    ScrollTrigger.refresh();
  };

  window.addEventListener("resize", onResize);
  window.addEventListener("load", onLoad);
  document.fonts?.addEventListener("loadingdone", onResize);
  void document.fonts?.ready.then(onResize);
  requestAnimationFrame(onResize);

  return {
    stop() {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", onLoad);
      document.fonts?.removeEventListener("loadingdone", onResize);
      timeline.scrollTrigger?.kill();
      timeline.kill();
      lenis?.destroy();
    },
  };
}
