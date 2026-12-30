/** An M made of two exchange arrows: one going up, one coming down. */
export function Logo() {
  return (
    <a className="logo" href="/" aria-label="MoneyMate">
      <svg width="40" height="40" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 41V9L24 25 36 9v30" />
        <path d="M4 18l8-9M28 32l8 8 8-8" />
      </svg>
      <span>MoneyMate</span>
    </a>
  );
}
