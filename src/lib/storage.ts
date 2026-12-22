import { validateStoredData } from "@/lib/backup";
import { SCHEMA_VERSION, type AppData } from "@/types";

export const STORAGE_KEY = "cronograma-organico:v1";
export const RECOVERY_KEY = `${STORAGE_KEY}:recovery`;

export function emptyData(): AppData {
  return {
    schemaVersion: SCHEMA_VERSION,
    subjects: [],
    scheduleEntries: [],
    tasks: [],
    pomodoroSettings: { studyMinutes: 25, breakMinutes: 5 },
    studyRecords: [],
    preparations: [],
    prepSubjects: [],
    questionSessions: [],
  };
}

export type LoadResult =
  | { status: "ok"; data: AppData; raw: string | null }
  | { status: "blocked"; raw: string; reason: string };

/** Lê os dados salvos. Dado ilegível nunca é alterado: devolve "blocked" (FR-031a). */
export function loadData(): LoadResult {
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return { status: "blocked", raw: "", reason: "Não foi possível acessar o armazenamento do navegador." };
  }
  if (raw === null) return { status: "ok", data: emptyData(), raw: null };
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { status: "blocked", raw, reason: "Os dados salvos não são um JSON válido." };
  }
  const result = validateStoredData(parsed);
  if (!result.ok) return { status: "blocked", raw, reason: result.error };
  return { status: "ok", data: result.data, raw };
}

export type WriteResult =
  | { status: "saved"; raw: string }
  | { status: "stale" }
  | { status: "error"; message: string };

function readCurrent(): string | null {
  return window.localStorage.getItem(STORAGE_KEY);
}

function describe(error: unknown): string {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "QuotaExceededError" || name === "NS_ERROR_DOM_QUOTA_REACHED") {
    return "O armazenamento do navegador está cheio.";
  }
  return "Não foi possível gravar no armazenamento do navegador.";
}

/**
 * Grava somente se o valor atual do LocalStorage for o último que esta aba leu ou gravou.
 * Se outra aba alterou os dados, devolve "stale" sem gravar (FR-031b).
 */
export function writeData(raw: string, lastRaw: string | null): WriteResult {
  try {
    if (readCurrent() !== lastRaw) return { status: "stale" };
    window.localStorage.setItem(STORAGE_KEY, raw);
    return { status: "saved", raw };
  } catch (error) {
    return { status: "error", message: describe(error) };
  }
}

/**
 * Importação sobre dado ilegível: copia o original para a chave de recuperação, confere a cópia
 * e só então grava o novo estado. Em qualquer falha, a chave principal permanece intacta e nada é
 * apagado para liberar espaço (FR-031a).
 */
export function writeOverCorrupted(raw: string, lastRaw: string | null): WriteResult {
  try {
    const original = readCurrent();
    if (original !== lastRaw) return { status: "stale" };
    if (original !== null) {
      const key =
        window.localStorage.getItem(RECOVERY_KEY) === null
          ? RECOVERY_KEY
          : `${RECOVERY_KEY}:${Date.now()}`;
      window.localStorage.setItem(key, original);
      if (window.localStorage.getItem(key) !== original) {
        return { status: "error", message: "A cópia de recuperação dos dados originais não pôde ser confirmada." };
      }
    }
    window.localStorage.setItem(STORAGE_KEY, raw);
    return { status: "saved", raw };
  } catch (error) {
    return {
      status: "error",
      message: `${describe(error)} A importação foi interrompida e os dados originais foram mantidos.`,
    };
  }
}
