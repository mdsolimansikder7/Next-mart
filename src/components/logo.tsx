import Link from "next/link";

type LogoProps = {
  inverse?: boolean;
  compact?: boolean;
};

export function Logo({ inverse = false, compact = false }: LogoProps) {
  return (
    <Link aria-label="Nextmart home" className={`brand ${inverse ? "brand-inverse" : ""}`} href="/">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="none">
          <path d="M8 8L24 24M24 8L8 24" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
          <circle cx="8" cy="8" r="3" fill="currentColor" />
          <circle cx="24" cy="8" r="3" fill="currentColor" />
          <circle cx="8" cy="24" r="3" fill="currentColor" />
          <circle cx="24" cy="24" r="3" fill="currentColor" />
        </svg>
      </span>
      {!compact && <span className="brand-name">nextmart</span>}
    </Link>
  );
}
