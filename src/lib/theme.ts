/**
 * Cores usadas fora do CSS (gráficos e seletor de cor das matérias).
 * Os tokens vêm de app/globals.css; aqui só há referências a eles, exceto a lista
 * de cores de matéria, que precisa ser hexadecimal para ser gravada nos dados.
 */
export const COLOR = {
  bg: "var(--bg)",
  surface: "var(--surface)",
  surface2: "var(--surface-2)",
  border: "var(--border)",
  text: "var(--text)",
  muted: "var(--muted)",
  accent: "var(--accent)",
  blue: "var(--blue)",
  cyan: "var(--cyan)",
  success: "var(--success)",
  warning: "var(--warning)",
  danger: "var(--danger)",
} as const;

/** Opções de cor de identificação das matérias (paleta Midnight Aurora). */
export const SUBJECT_COLORS = ["#a78bfa", "#60a5fa", "#22d3ee", "#34d399", "#fbbf24", "#fb7185", "#f0abfc"];

export const FALLBACK_SUBJECT_COLOR = SUBJECT_COLORS[0];

/** Cor de texto legível (escura ou clara) sobre um fundo hexadecimal. */
export function readableTextOn(hex: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return "#0b1020";
  const n = parseInt(m[1], 16);
  const lin = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
  return luminance > 0.25 ? "#0b1020" : "#f1f5f9";
}
