import { useEffect, useRef } from "react";
import { APPS } from "../content/apps";

const NODES = APPS.length;

function token(name: string, fallback: string): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

/**
 * Decorative constellation for beat 05: 21 nodes, one per tool, drawn once.
 * The real, accessible list of tools is DOM text next to it. Dropped on mobile
 * by CSS (.constellation-wrap is display:none under 768 px).
 */
export function Constellation() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    let frame = 0;
    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const rx = width * 0.38;
      const ry = height * 0.36;
      const line = token("--color-line", "#1b2634");
      const signal = token("--color-signal", "#3be0c0");
      const faint = token("--color-faint", "#7a879e");

      const points = Array.from({ length: NODES }, (_, index) => {
        const angle = -Math.PI / 2 + (index / NODES) * Math.PI * 2;
        return { x: cx + Math.cos(angle) * rx, y: cy + Math.sin(angle) * ry };
      });

      context.lineWidth = 1;
      context.strokeStyle = line;
      context.beginPath();
      points.forEach((point, index) => {
        const next = points[(index + 8) % NODES];
        if (!next) return;
        context.moveTo(point.x, point.y);
        context.lineTo(next.x, next.y);
      });
      context.stroke();

      context.strokeStyle = signal;
      context.globalAlpha = 0.35;
      context.beginPath();
      points.forEach((point, index) => {
        const next = points[(index + 1) % NODES];
        if (!next) return;
        context.moveTo(point.x, point.y);
        context.lineTo(next.x, next.y);
      });
      context.stroke();
      context.globalAlpha = 1;

      points.forEach((point, index) => {
        const highlighted = index === 0;
        context.beginPath();
        context.arc(point.x, point.y, highlighted ? 4 : 2.2, 0, Math.PI * 2);
        context.fillStyle = highlighted ? signal : faint;
        context.globalAlpha = highlighted ? 1 : 0.7;
        context.fill();
      });
      context.globalAlpha = 1;
    };

    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    };
    schedule();

    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(schedule) : undefined;
    observer?.observe(canvas);
    window.addEventListener("resize", schedule);

    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <div className="constellation-wrap" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
