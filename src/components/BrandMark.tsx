import { Link } from "@tanstack/react-router";

export function BrandMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="nrg-brand" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#d8ff63" />
          <stop offset="100%" stopColor="#63e6cf" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#nrg-brand)" />
      <path d="M18.7 5.5 9.5 18.1h5.1l-1.4 8.4 9.3-12.9h-5.2z" fill="#0b1512" />
    </svg>
  );
}

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="group flex items-center gap-2.5" aria-label="NRG Loja — início">
      <BrandMark className="h-9 w-9 transition-transform duration-200 group-hover:-rotate-6" />
      <span className="flex items-baseline gap-2">
        <span className="font-display text-xl font-extrabold tracking-tight">NRG</span>
        {!compact && (
          <span className="hidden text-[10px] font-semibold uppercase tracking-[0.28em] text-muted-foreground sm:inline">
            Loja
          </span>
        )}
      </span>
    </Link>
  );
}
