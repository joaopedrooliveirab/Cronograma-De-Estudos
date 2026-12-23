interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Texto lido por leitores de tela */
  label: string;
}

/** Interruptor liga/desliga acessível (role="switch"). */
export function Switch({ checked, onChange, label }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors duration-(--dur-button) ease-standard active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 ${
        checked ? "border-primary bg-primary" : "border-border-strong bg-surface-2"
      }`}
    >
      <span
        aria-hidden
        className={`absolute top-0.5 left-0.5 h-4.5 w-4.5 rounded-full transition-transform duration-(--dur-button) ease-standard ${
          checked ? "translate-x-5 bg-primary-fg" : "translate-x-0 bg-taupe"
        }`}
      />
    </button>
  );
}
