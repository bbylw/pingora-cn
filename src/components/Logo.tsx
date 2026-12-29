type LogoProps = {
  size?: number;
  className?: string;
  title?: string;
};

/**
 * A "P" drawn like a railway switch: the bowl of the letter forks into two
 * rails that leave toward two destinations, with a single signal dot.
 */
export function LogoMark({ size = 30, className = "", title }: LogoProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <path d="M8.5 31V6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" />
      <path
        d="M8.5 6H16.5a6.6 6.6 0 0 1 0 13.2H8.5"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="square"
      />
      <path d="M17 19.2 30 29" stroke="currentColor" strokeWidth="1.7" strokeLinecap="square" />
      <path d="M18.6 17.6 30 14.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="square" />
      <circle cx="30" cy="29" r="2.3" fill="var(--oxide, #a52b1e)" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <a className="brand" href="#top" aria-label="Pingora 首页">
      <LogoMark size={30} className="brand__mark" />
      <span className="brand__word">Pingora</span>
    </a>
  );
}
