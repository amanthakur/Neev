/** Neev's mark: a small n that is also a doorway, cut from one printing block. */
export function NeevMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="9" fill="var(--nv-print-1)" />
      <rect x="0.5" y="0.5" width="31" height="31" rx="8.5" fill="none" stroke="#fff" strokeOpacity="0.14" />
      <path d="M7.5 25V15.5a8.5 8.5 0 0 1 17 0V25z" fill="var(--nv-print-6)" />
      <path d="M13 25v-9.2a3 3 0 0 1 6 0V25z" fill="var(--nv-print-3)" />
    </svg>
  );
}
