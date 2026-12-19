/** Adépẹ̀jú's monogram, redrawn as one stroke from her card. */
export function Mark({ className = "", title }: { className?: string; title?: string }) {
  return (
    <svg
      className={`mark ${className}`}
      viewBox="90 68 365 330"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <path
        d="M322 210 L252 96 L206 166 L333 372 L430 372 A162 162 0 0 0 115 372 L216 372 L181 331"
        fill="none"
        stroke="currentColor"
        strokeWidth="27"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`wordmark ${className}`}>
      <Mark />
      <span className="wordmark__name">Adépẹ̀jú Aláṣọ</span>
    </span>
  );
}
