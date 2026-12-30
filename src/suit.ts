const symbols: Record<string, string> = {
  "♣": "M9 13C-1 21-4 6 8 8C-1 -3 21 -3 12 8C24 6 21 21 11 13L14 19H6Z",
  "♠": "M10 0C8 5 0 7 1 12Q3 19 9 13L6 19H14L11 13Q17 19 19 12C20 7 12 5 10 0",
  "♥": "M10 19C7 15 0 10 1 5C2 0 8 0 10 5C12 0 18 0 19 5C20 10 13 15 10 19",
  "♦": "M10 0L18 10L10 20L2 10Z",
};
export function suit(key: string) {
  return (
    '<svg viewBox="0 0 20 20" aria-label="' +
    key +
    '"><path fill="currentColor" d="' +
    symbols[key] +
    '"/></svg>'
  );
}
