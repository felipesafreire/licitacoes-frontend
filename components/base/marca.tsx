export function Marca({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 font-heading text-base font-bold tracking-tight ${className}`}>
      <svg viewBox="0 0 32 32" className="size-7 shrink-0" aria-hidden>
        <rect width="32" height="32" rx="7" className="fill-primary" />
        <path d="M7 24A17 17 0 0 1 24 7M12 24A12 12 0 0 1 24 12" className="fill-none stroke-primary-foreground" strokeWidth="2.4" strokeLinecap="round" opacity=".55" />
        <circle cx="22.5" cy="22.5" r="3.5" className="fill-primary-foreground" />
      </svg>
      Radar de Licitações
    </span>
  );
}
