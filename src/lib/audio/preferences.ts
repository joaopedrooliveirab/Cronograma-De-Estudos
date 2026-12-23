import { useSyncExternalStore } from "react";

/**
 * Preferências de áudio do Pomodoro.
 *
 * Ficam numa chave própria do LocalStorage, FORA do AppData: são ajustes deste dispositivo
 * (volume, som escolhido), não registros do usuário. Assim o formato do backup e a validação
 * de importação não mudam, e backups antigos continuam compatíveis.
 */

export const AMBIENT_SOUNDS = [
  { id: "rain", label: "Chuva" },
  { id: "forest", label: "Floresta" },
  { id: "ocean", label: "Oceano" },
  { id: "fire", label: "Lareira" },
  { id: "cafe", label: "Cafeteria" },
  { id: "birds", label: "Pássaros" },
] as const;

export type AmbientId = (typeof AMBIENT_SOUNDS)[number]["id"];
export type AmbientChoice = AmbientId | "none";

export interface AudioPreferences {
  /** Toca o sino ao fim de cada ciclo de estudo ou descanso */
  bellEnabled: boolean;
  /** 0 a 1 */
  bellVolume: number;
  /** Som ambiente escolhido; "none" = desativado (padrão) */
  ambient: AmbientChoice;
  /** 0 a 1 */
  ambientVolume: number;
}

export const DEFAULT_AUDIO_PREFERENCES: AudioPreferences = {
  bellEnabled: true,
  bellVolume: 0.7,
  ambient: "none",
  ambientVolume: 0.4,
};

export const AUDIO_STORAGE_KEY = "cronograma-organico:audio:v1";

const clamp01 = (value: unknown, fallback: number): number =>
  typeof value === "number" && Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : fallback;

/** Aceita qualquer valor lido do armazenamento e devolve preferências válidas. */
export function sanitizeAudioPreferences(raw: unknown): AudioPreferences {
  const o = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : {};
  const d = DEFAULT_AUDIO_PREFERENCES;
  const ambient = AMBIENT_SOUNDS.some((s) => s.id === o.ambient) ? (o.ambient as AmbientId) : "none";
  return {
    bellEnabled: typeof o.bellEnabled === "boolean" ? o.bellEnabled : d.bellEnabled,
    bellVolume: clamp01(o.bellVolume, d.bellVolume),
    ambient,
    ambientVolume: clamp01(o.ambientVolume, d.ambientVolume),
  };
}

// ---- armazenamento observável (para useSyncExternalStore) --------------------------------

let cachedRaw: string | null | undefined;
let cached: AudioPreferences = DEFAULT_AUDIO_PREFERENCES;
const listeners = new Set<() => void>();

function readStorage(): string | null {
  try {
    return window.localStorage.getItem(AUDIO_STORAGE_KEY);
  } catch {
    return null; // armazenamento indisponível: valem os padrões
  }
}

function getSnapshot(): AudioPreferences {
  const raw = readStorage();
  if (raw === cachedRaw) return cached;
  cachedRaw = raw;
  try {
    cached = raw === null ? DEFAULT_AUDIO_PREFERENCES : sanitizeAudioPreferences(JSON.parse(raw));
  } catch {
    cached = DEFAULT_AUDIO_PREFERENCES; // conteúdo ilegível: ignora, sem apagar
  }
  return cached;
}

function subscribe(notify: () => void): () => void {
  listeners.add(notify);
  const onStorage = (event: StorageEvent) => {
    if (event.key === AUDIO_STORAGE_KEY || event.key === null) notify();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", onStorage);
  };
}

/** Atualiza parte das preferências e avisa quem estiver observando. */
export function updateAudioPreferences(patch: Partial<AudioPreferences>): void {
  const next = sanitizeAudioPreferences({ ...getSnapshot(), ...patch });
  try {
    window.localStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Sem espaço ou bloqueado: a mudança vale nesta sessão, mas não é gravada.
    cachedRaw = readStorage();
    cached = next;
  }
  listeners.forEach((notify) => notify());
}

export function useAudioPreferences(): AudioPreferences {
  return useSyncExternalStore(subscribe, getSnapshot, () => DEFAULT_AUDIO_PREFERENCES);
}
