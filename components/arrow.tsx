// The arrow drawn inside buttons and links. Decorative: the visible label already says where it goes.
export function Arrow({ direction = 'out' }: { direction?: 'out' | 'down' }) {
  return (
    <svg className={`arrow arrow--${direction}`} viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
      {direction === 'out' ? <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" /> : <path d="M8 3v10M3.5 8.5 8 13l4.5-4.5" />}
    </svg>
  );
}
