import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

interface Props {
  value: string;
  label: string;
  /** Visible button text; defaults to the label. */
  buttonText?: string;
  className?: string;
}

/**
 * Clipboard copy with a visible confirmation. Falls back to a hidden textarea
 * and execCommand when the async Clipboard API is unavailable (older browsers,
 * non-secure origins).
 */
export function CopyButton({ value, label, buttonText, className }: Props) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => {
      if (timer.current !== undefined) window.clearTimeout(timer.current);
    };
  }, []);

  const copy = async () => {
    let ok: boolean;
    try {
      await navigator.clipboard.writeText(value);
      ok = true;
    } catch {
      ok = legacyCopy(value);
    }
    if (!ok) return;
    setCopied(true);
    if (timer.current !== undefined) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      type="button"
      className={className ?? "btn btn-ghost"}
      onClick={copy}
      aria-label={copied ? `${label} copied` : label}
    >
      {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
      <span>{copied ? "Copied" : (buttonText ?? label)}</span>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? `${label} copied to clipboard` : ""}
      </span>
    </button>
  );
}

function legacyCopy(value: string): boolean {
  if (typeof document === "undefined") return false;
  const area = document.createElement("textarea");
  area.value = value;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    document.body.removeChild(area);
  }
}
