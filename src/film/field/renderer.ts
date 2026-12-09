import * as THREE from "three";
import {
  MOBILE_POINT_COUNT,
  beatAt,
  formationWeights,
  generateClusterEdges,
  generateFormations,
  generateRingEdges,
} from "../../lib/formations";
import { SIGNAL_ROOM } from "../../lib/contrast";
import { LINE_FRAGMENT, LINE_VERTEX, POINT_FRAGMENT, POINT_VERTEX } from "./shaders";

export interface FieldHandle {
  setProgress(progress: number): void;
  dispose(): void;
}

export interface FieldOptions {
  onFailure?: () => void;
}

export interface FilmStats {
  frames: number;
  paused: boolean;
  fps: number;
  avgFrameMs: number;
  progress: number;
}

declare global {
  interface Window {
    __signalRoomFilm?: FilmStats;
  }
}

function cssToken(name: string, fallback: string): string {
  if (typeof getComputedStyle !== "function") return fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

function tokenColor(name: string, fallback: string): THREE.Color {
  return new THREE.Color(cssToken(name, fallback));
}

/** Builds the one point field and two edge buffers, and starts the render loop. */
export function createField(canvas: HTMLCanvasElement, options: FieldOptions = {}): FieldHandle {
  const isNarrow = window.innerWidth < 1024;
  const count = isNarrow ? MOBILE_POINT_COUNT : undefined;
  const formations = generateFormations(count);
  const clusterEdges = generateClusterEdges(count ? 420 : 900);
  const ringEdges = generateRingEdges();

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: true,
    powerPreference: "low-power",
  });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-7.5, 7.5, 4.2, -4.2, 0.1, 60);
  camera.position.z = 20;

  const group = new THREE.Group();
  scene.add(group);

  const pointGeometry = new THREE.BufferGeometry();
  pointGeometry.setAttribute("position", new THREE.BufferAttribute(formations.positions.noise, 3));
  pointGeometry.setAttribute("aForm0", new THREE.BufferAttribute(formations.positions.noise, 3));
  pointGeometry.setAttribute("aForm1", new THREE.BufferAttribute(formations.positions.clusters, 3));
  pointGeometry.setAttribute("aForm2", new THREE.BufferAttribute(formations.positions.spine, 3));
  pointGeometry.setAttribute("aForm3", new THREE.BufferAttribute(formations.positions.query, 3));
  pointGeometry.setAttribute("aForm4", new THREE.BufferAttribute(formations.positions.ring, 3));
  pointGeometry.setAttribute("aForm5", new THREE.BufferAttribute(formations.positions.point, 3));
  pointGeometry.setAttribute("aKind", new THREE.BufferAttribute(formations.kinds, 1));
  pointGeometry.setAttribute("aMatch", new THREE.BufferAttribute(formations.matched, 1));

  const pointMaterial = new THREE.ShaderMaterial({
    vertexShader: POINT_VERTEX,
    fragmentShader: POINT_FRAGMENT,
    uniforms: {
      uWeights: { value: [1, 0, 0, 0, 0, 0] },
      uSize: { value: 2.1 },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uOpacity: { value: 0.9 },
      uSignal: { value: 0 },
      uFlash: { value: 0 },
      uColorFaint: { value: tokenColor("--color-faint", SIGNAL_ROOM.faint) },
      uColorSignal: { value: tokenColor("--color-signal", SIGNAL_ROOM.accent) },
      uColorInfo: { value: tokenColor("--color-info", SIGNAL_ROOM.info) },
      uColorAmber: { value: tokenColor("--color-amber", SIGNAL_ROOM.amber) },
      uColorCritical: { value: tokenColor("--color-critical", SIGNAL_ROOM.critical) },
    },
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(pointGeometry, pointMaterial);
  points.frustumCulled = false;
  points.renderOrder = 2;
  group.add(points);

  const makeLines = (positions: Float32Array, reveal: Float32Array): THREE.LineSegments => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aReveal", new THREE.BufferAttribute(reveal, 1));
    const material = new THREE.ShaderMaterial({
      vertexShader: LINE_VERTEX,
      fragmentShader: LINE_FRAGMENT,
      uniforms: {
        uReveal: { value: 0 },
        uOpacity: { value: 0 },
        uColor: { value: tokenColor("--color-signal", SIGNAL_ROOM.accent) },
      },
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
    });
    const lines = new THREE.LineSegments(geometry, material);
    lines.frustumCulled = false;
    lines.renderOrder = 1;
    return lines;
  };

  const clusterLines = makeLines(clusterEdges.positions, clusterEdges.reveal);
  const ringLines = makeLines(ringEdges.positions, ringEdges.reveal);
  group.add(clusterLines, ringLines);

  const stats: FilmStats = { frames: 0, paused: false, fps: 0, avgFrameMs: 0, progress: 0 };
  window.__signalRoomFilm = stats;

  const state = {
    target: 0,
    current: 0,
    lastBeat: -1,
    flashStart: -1000,
    pointerX: 0,
    pointerY: 0,
  };

  const canParallax = window.matchMedia?.("(pointer: fine)").matches ?? false;

  const onPointerMove = (event: PointerEvent) => {
    state.pointerX = (event.clientX / Math.max(1, window.innerWidth) - 0.5) * 0.5;
    state.pointerY = (event.clientY / Math.max(1, window.innerHeight) - 0.5) * 0.3;
  };
  if (canParallax) window.addEventListener("pointermove", onPointerMove, { passive: true });

  const resize = () => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    pointMaterial.uniforms.uPixelRatio!.value = renderer.getPixelRatio();
    const aspect = width / Math.max(1, height);
    const halfWidth = 7.5;
    const halfHeight = halfWidth / Math.max(1, aspect);
    camera.left = -halfWidth;
    camera.right = halfWidth;
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener("resize", resize);

  let raf = 0;
  let lastFrame = 0;
  let sampleStart = 0;
  let sampleFrames = 0;
  let disposed = false;

  const render = (now: number) => {
    raf = 0;
    if (disposed || stats.paused) return;

    const delta = lastFrame === 0 ? 16.7 : Math.min(64, now - lastFrame);
    lastFrame = now;
    const easing = 1 - Math.exp(-delta / 90);
    state.current += (state.target - state.current) * easing;

    const weights = formationWeights(state.current);
    pointMaterial.uniforms.uWeights!.value = weights;
    pointMaterial.uniforms.uSignal!.value = weights[3] ?? 0;

    const beat = beatAt(state.current);
    if (beat === 3 && state.lastBeat !== 3) state.flashStart = now;
    state.lastBeat = beat;
    const flash = Math.max(0, 1 - (now - state.flashStart) / 320);
    pointMaterial.uniforms.uFlash!.value = flash;

    group.position.x += (state.pointerX - group.position.x) * 0.06;
    group.position.y += (-state.pointerY - group.position.y) * 0.06;

    const clusterWeight = weights[1] ?? 0;
    const ringWeight = weights[4] ?? 0;
    const clusterMaterial = clusterLines.material as THREE.ShaderMaterial;
    clusterMaterial.uniforms.uReveal!.value = clusterWeight;
    clusterMaterial.uniforms.uOpacity!.value = clusterWeight;
    const ringMaterial = ringLines.material as THREE.ShaderMaterial;
    ringMaterial.uniforms.uReveal!.value = ringWeight;
    ringMaterial.uniforms.uOpacity!.value = ringWeight;

    renderer.render(scene, camera);

    stats.frames += 1;
    sampleFrames += 1;
    if (sampleStart === 0) sampleStart = now;
    if (now - sampleStart >= 1000) {
      const elapsed = now - sampleStart;
      stats.fps = Math.round((sampleFrames * 1000) / elapsed);
      stats.avgFrameMs = Math.round((elapsed / sampleFrames) * 100) / 100;
      sampleStart = now;
      sampleFrames = 0;
    }
    raf = requestAnimationFrame(render);
  };

  const start = () => {
    if (disposed || stats.paused || raf !== 0) return;
    lastFrame = 0;
    raf = requestAnimationFrame(render);
  };
  const pause = () => {
    stats.paused = true;
    if (raf !== 0) cancelAnimationFrame(raf);
    raf = 0;
  };
  const resume = () => {
    if (disposed) return;
    stats.paused = false;
    start();
  };

  const onVisibility = () => {
    if (document.hidden) pause();
    else resume();
  };
  document.addEventListener("visibilitychange", onVisibility);

  let observer: IntersectionObserver | undefined;
  if (typeof IntersectionObserver === "function") {
    observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      if (entry.isIntersecting) resume();
      else pause();
    });
    observer.observe(canvas);
  }

  const onLost = (event: Event) => {
    event.preventDefault();
    pause();
    options.onFailure?.();
  };
  canvas.addEventListener("webglcontextlost", onLost);

  start();

  return {
    setProgress(progress: number) {
      const next = Math.min(1, Math.max(0, Number.isFinite(progress) ? progress : 0));
      state.target = next;
      stats.progress = next;
    },
    dispose() {
      disposed = true;
      pause();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("webglcontextlost", onLost);
      observer?.disconnect();
      pointGeometry.dispose();
      pointMaterial.dispose();
      for (const line of [clusterLines, ringLines]) {
        line.geometry.dispose();
        (line.material as THREE.ShaderMaterial).dispose();
      }
      renderer.dispose();
      if (window.__signalRoomFilm === stats) delete window.__signalRoomFilm;
    },
  };
}
