import { useSyncExternalStore } from "react";

/**
 * Valores visuais usados fora do CSS (gráficos e seletor de cor das matérias).
 * Os tokens de cor/movimento vêm de app/globals.css; aqui só há referências a eles,
 * exceto a lista de cores de matéria, que precisa ser hexadecimal para ser gravada nos dados.
 */
export const COLOR = {
  bg: "var(--ivory)",
  surface: "var(--paper)",
  surface2: "var(--sand-soft)",
  border: "var(--line)",
  text: "var(--graphite)",
  muted: "var(--muted-ink)",
  accent: "var(--slate)",
  sand: "var(--sand)",
  taupe: "var(--taupe)",
  success: "var(--olive)",
  warning: "var(--amber)",
  danger: "var(--terracotta)",
} as const;

/** Duração (ms) das animações de gráficos — igual a --dur-chart. */
export const CHART_ANIMATION_MS = 400;

/** Opções de cor de identificação das matérias (paleta Organic Editorial). */
export const SUBJECT_COLORS = ["#4b4e57", "#8b7e6a", "#5c6b2f", "#a8452e", "#b7791f", "#6f8396", "#a68a64"];

export const FALLBACK_SUBJECT_COLOR = SUBJECT_COLORS[0];

/** Cor de texto legível (escura ou clara) sobre um fundo hexadecimal. */
export function readableTextOn(hex: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return "#2e2e33";
  const n = parseInt(m[1], 16);
  const lin = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
  return luminance > 0.3 ? "#2e2e33" : "#f3efe6";
}

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

/** Verdadeiro quando o usuário pediu menos movimento (usado nos gráficos). */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    (notify) => {
      const query = window.matchMedia(REDUCED_QUERY);
      query.addEventListener("change", notify);
      return () => query.removeEventListener("change", notify);
    },
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false,
  );
}
