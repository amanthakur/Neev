/** Neev's mark: a small n that is also a doorway. */
export function NeevMark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="9" fill="var(--nv-fill)" />
      <path d="M8 24.5V15.5a8 8 0 0 1 16 0v9h-5.2v-9a2.8 2.8 0 0 0-5.6 0v9z" fill="var(--nv-fill-ink)" />
    </svg>
  );
}
