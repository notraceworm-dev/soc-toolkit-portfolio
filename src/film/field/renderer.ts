import * as THREE from "three";
import {
  MOBILE_POINT_COUNT,
  QUERY_BOX,
  beatAt,
  generateClusterEdges,
  generateFormations,
  generateRingEdges,
} from "../../lib/formations";
import { clamp, formationMixAt } from "../../lib/filmMath";
import { SIGNAL_ROOM } from "../../lib/contrast";
import { LINE_FRAGMENT, LINE_VERTEX, POINT_FRAGMENT, POINT_VERTEX } from "./shaders";

export interface FieldHandle {
  setBeatPosition(beatPosition: number): void;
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
  beatPosition: number;
  beat: number;
  weights: number[];
  from: number;
  to: number;
  t: number;
  scan: number;
  /** 64x36 grayscale sample of the current canvas, for continuity checks. */
  sample: () => number[];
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

/** Builds the one point field, edges and scan line, and starts the render loop. */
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
    preserveDrawingBuffer: true,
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
  pointGeometry.setAttribute("aDelay", new THREE.BufferAttribute(formations.delay, 1));
  pointGeometry.setAttribute("aFamily", new THREE.BufferAttribute(formations.family, 1));
  pointGeometry.setAttribute("aNode", new THREE.BufferAttribute(formations.ringNode, 1));
  pointGeometry.setAttribute("aKnot", new THREE.BufferAttribute(formations.spineKnot, 1));

  const pointMaterial = new THREE.ShaderMaterial({
    vertexShader: POINT_VERTEX,
    fragmentShader: POINT_FRAGMENT,
    uniforms: {
      uFromMask: { value: [1, 0, 0, 0, 0, 0] },
      uToMask: { value: [0, 1, 0, 0, 0, 0] },
      uT: { value: 0 },
      uTime: { value: 0 },
      uSize: { value: 2.6 },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uOpacity: { value: 0.9 },
      uQuery: { value: 0 },
      uScanX: { value: QUERY_BOX.x0 },
      uCluster: { value: 0 },
      uRing: { value: 0 },
      uSpine: { value: 0 },
      uFinal: { value: 0 },
      uColorFaint: { value: tokenColor("--color-muted", SIGNAL_ROOM.muted) },
      uColorSignal: { value: tokenColor("--color-signal", SIGNAL_ROOM.accent) },
      uColorInfo: { value: tokenColor("--color-info", SIGNAL_ROOM.info) },
      uColorAmber: { value: tokenColor("--color-amber", SIGNAL_ROOM.amber) },
      uColorCritical: { value: tokenColor("--color-critical", SIGNAL_ROOM.critical) },
      uFamily0: { value: tokenColor("--color-info", SIGNAL_ROOM.info) },
      uFamily1: { value: tokenColor("--color-signal", SIGNAL_ROOM.accent) },
      uFamily2: { value: tokenColor("--color-amber", SIGNAL_ROOM.amber) },
      uFamily3: { value: tokenColor("--color-muted", SIGNAL_ROOM.muted) },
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

  const makeLines = (
    positions: Float32Array,
    reveal: Float32Array,
    color: string,
  ): THREE.LineSegments => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aReveal", new THREE.BufferAttribute(reveal, 1));
    const material = new THREE.ShaderMaterial({
      vertexShader: LINE_VERTEX,
      fragmentShader: LINE_FRAGMENT,
      uniforms: {
        uReveal: { value: 0 },
        uOpacity: { value: 0 },
        uColor: { value: new THREE.Color(color) },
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

  const clusterLines = makeLines(
    clusterEdges.positions,
    clusterEdges.reveal,
    cssToken("--color-muted", SIGNAL_ROOM.muted),
  );
  const ringLines = makeLines(
    ringEdges.positions,
    ringEdges.reveal,
    cssToken("--color-signal", SIGNAL_ROOM.accent),
  );
  group.add(clusterLines, ringLines);

  // A single hairline that sweeps the query grid with the scroll.
  const scanGeometry = new THREE.BufferGeometry();
  scanGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(
      new Float32Array([QUERY_BOX.x0, QUERY_BOX.y0, 0.2, QUERY_BOX.x0, QUERY_BOX.y1, 0.2]),
      3,
    ),
  );
  const scanMaterial = new THREE.LineBasicMaterial({
    color: tokenColor("--color-signal", SIGNAL_ROOM.accent),
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: false,
  });
  const scanLine = new THREE.Line(scanGeometry, scanMaterial);
  scanLine.frustumCulled = false;
  scanLine.renderOrder = 3;
  group.add(scanLine);

  const readBuffer = { data: new Uint8Array(1) };

  const stats: FilmStats = {
    frames: 0,
    paused: false,
    fps: 0,
    avgFrameMs: 0,
    beatPosition: 0,
    beat: 0,
    weights: [1, 0, 0, 0, 0, 0],
    from: 0,
    to: 0,
    t: 0,
    scan: 0,
    sample: () => {
      renderer.render(scene, camera);
      const gl = renderer.getContext();
      const width = renderer.domElement.width;
      const height = renderer.domElement.height;
      const size = width * height * 4;
      if (readBuffer.data.length !== size) readBuffer.data = new Uint8Array(size);
      gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, readBuffer.data);
      const cols = 64;
      const rows = 36;
      const blockWidth = Math.max(1, Math.floor(width / cols));
      const blockHeight = Math.max(1, Math.floor(height / rows));
      const values = new Array<number>(cols * rows);
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          let total = 0;
          let count = 0;
          for (let y = row * blockHeight; y < (row + 1) * blockHeight; y += 2) {
            for (let x = col * blockWidth; x < (col + 1) * blockWidth; x += 2) {
              const o = (y * width + x) * 4;
              total += ((readBuffer.data[o] ?? 0) + (readBuffer.data[o + 1] ?? 0) + (readBuffer.data[o + 2] ?? 0)) / 3;
              count += 1;
            }
          }
          values[row * cols + col] = count === 0 ? 0 : total / count;
        }
      }
      return values;
    },
  };
  window.__signalRoomFilm = stats;

  const state = {
    target: 0,
    current: 0,
    time: 0,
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
    state.time += delta / 1000;
    const easing = 1 - Math.exp(-delta / 90);
    state.current += (state.target - state.current) * easing;

    const mix = formationMixAt(state.current);
    const weights = mix.weights;
    const clusterWeight = weights[1] ?? 0;
    const spineWeight = weights[2] ?? 0;
    const queryWeight = weights[3] ?? 0;
    const ringWeight = weights[4] ?? 0;
    const scan = clamp((state.current - 2.85) / 1.15, 0, 1);
    const scanX = QUERY_BOX.x0 + scan * (QUERY_BOX.x1 - QUERY_BOX.x0);

    const fromMask = [0, 0, 0, 0, 0, 0];
    const toMask = [0, 0, 0, 0, 0, 0];
    fromMask[mix.from] = 1;
    toMask[mix.to] = 1;
    pointMaterial.uniforms.uFromMask!.value = fromMask;
    pointMaterial.uniforms.uToMask!.value = toMask;
    pointMaterial.uniforms.uT!.value = mix.t;
    pointMaterial.uniforms.uTime!.value = state.time;
    pointMaterial.uniforms.uCluster!.value = clusterWeight;
    pointMaterial.uniforms.uSpine!.value = spineWeight;
    pointMaterial.uniforms.uQuery!.value = queryWeight;
    pointMaterial.uniforms.uRing!.value = ringWeight;
    pointMaterial.uniforms.uFinal!.value = weights[5] ?? 0;
    pointMaterial.uniforms.uScanX!.value = scanX;
    pointMaterial.uniforms.uOpacity!.value =
      1 - 0.18 * ringWeight - 0.1 * queryWeight;

    scanGeometry.attributes.position!.setX(0, scanX);
    scanGeometry.attributes.position!.setX(1, scanX);
    scanGeometry.attributes.position!.needsUpdate = true;
    scanMaterial.opacity = queryWeight * 0.95;

    group.position.x += (state.pointerX - group.position.x) * 0.06;
    group.position.y += (-state.pointerY - group.position.y) * 0.06;

    const clusterMaterial = clusterLines.material as THREE.ShaderMaterial;
    clusterMaterial.uniforms.uReveal!.value = clusterWeight;
    clusterMaterial.uniforms.uOpacity!.value = clusterWeight * 0.35;
    const ringMaterial = ringLines.material as THREE.ShaderMaterial;
    ringMaterial.uniforms.uReveal!.value = ringWeight;
    ringMaterial.uniforms.uOpacity!.value = ringWeight * 0.25;

    renderer.render(scene, camera);

    stats.beatPosition = state.current;
    stats.beat = beatAt(state.current);
    stats.weights = weights;
    stats.from = mix.from;
    stats.to = mix.to;
    stats.t = mix.t;
    stats.scan = scan;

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
    setBeatPosition(beatPosition: number) {
      state.target = clamp(beatPosition, 0, 5);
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
      scanGeometry.dispose();
      scanMaterial.dispose();
      renderer.dispose();
      if (window.__signalRoomFilm === stats) delete window.__signalRoomFilm;
    },
  };
}
