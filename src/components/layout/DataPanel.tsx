"use client";

import { Download, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Modal } from "@/components/ui/Modal";
import { useAppData } from "@/context/AppDataContext";
import { backupFileName, buildBackup, parseBackup, summarize } from "@/lib/backup";
import type { AppDataContent } from "@/types";

export function DataPanel({ onClose }: { onClose: () => void }) {
  const { data, blocked, stale, actions } = useAppData();
  const fileInput = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<AppDataContent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  function exportBackup() {
    const blob = new Blob([buildBackup(data)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = backupFileName(new Date());
    link.click();
    URL.revokeObjectURL(url);
  }

  async function chooseFile(file: File | undefined) {
    setError(null);
    setDone(false);
    if (!file) return;
    const result = parseBackup(await file.text());
    if (!result.ok) {
      setError(`Arquivo recusado: ${result.error} Os dados atuais não foram alterados.`);
      return;
    }
    setPending(result.content);
  }

  function confirmImport() {
    if (!pending) return;
    const result = actions.replaceAll(pending);
    setPending(null);
    if (fileInput.current) fileInput.current.value = "";
    if (result.ok) setDone(true);
    else setError(`Importação não concluída: ${result.error} Os dados anteriores foram mantidos.`);
  }

  return (
    <>
      <Modal title="Dados e backup" onClose={onClose}>
        <div className="space-y-5">
          <section>
            <h3 className="mb-1 text-sm font-semibold">Exportar</h3>
            <p className="mb-2 text-sm text-muted">Baixa um arquivo com todo o seu progresso.</p>
            <button type="button" className="btn" onClick={exportBackup} disabled={blocked}>
              <Download size={16} /> Exportar backup
            </button>
          </section>
          <section>
            <h3 className="mb-1 text-sm font-semibold">Importar</h3>
            <p className="mb-2 text-sm text-muted">
              Substitui os dados atuais pelos do arquivo, após confirmação.
              {blocked && " Esta é a forma de recuperar os dados ilegíveis."}
            </p>
            <input
              ref={fileInput}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(event) => chooseFile(event.target.files?.[0])}
            />
            <button
              type="button"
              className="btn"
              disabled={stale}
              onClick={() => fileInput.current?.click()}
            >
              <Upload size={16} /> Escolher arquivo de backup
            </button>
            {stale && (
              <p className="mt-2 text-sm text-warning">
                Importação indisponível: os dados foram alterados em outra aba. Recarregue a página.
              </p>
            )}
          </section>
          {error && <p className="field-error" role="alert">{error}</p>}
          {done && (
            <p className="text-sm text-success" role="status">
              Backup importado com sucesso.
            </p>
          )}
        </div>
      </Modal>
      {pending && (
        <ConfirmDialog
          title="Substituir os dados atuais?"
          confirmLabel="Substituir"
          onConfirm={confirmImport}
          onCancel={() => setPending(null)}
        >
          <p>O backup contém:</p>
          <ul className="list-inside list-disc">
            {summarize(pending).map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p>Os dados atuais serão substituídos.</p>
        </ConfirmDialog>
      )}
    </>
  );
}
