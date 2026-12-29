import { Link } from "../../lib/router";

type LogoMarkProps = {
  size?: number;
  className?: string;
  title?: string;
};

/**
 * Pingora mark: a rounded signal tile with a cut P and a trailing packet dot.
 */
export function LogoMark({ size = 30, className = "", title }: LogoMarkProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <rect width="32" height="32" rx="9" fill="var(--accent, #ff5b25)" />
      <path
        d="M10.4 24.4V7.8h6.8c3.7 0 6.2 2.1 6.2 5.4s-2.5 5.5-6.2 5.5h-3.1v5.7"
        stroke="#080a08"
        strokeWidth="3.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="23.1" cy="23.4" r="2.1" fill="#080a08" />
    </svg>
  );
}

export function Brand({
  to = "/",
  compact = false,
  className = "",
}: {
  to?: string;
  compact?: boolean;
  className?: string;
}) {
  return (
    <Link className={`brand ${className}`.trim()} to={to} aria-label="Pingora 首页">
      <LogoMark size={compact ? 26 : 30} className="brand__mark" />
      <span className="brand__word">pingora</span>
    </Link>
  );
}
