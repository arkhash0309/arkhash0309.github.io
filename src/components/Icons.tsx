const base = { width: 16, height: 16, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;
export const Arrow = () => (
  <svg {...base} className="ico"><path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" /></svg>
);
export const Out = () => (
  <svg {...base} className="ico"><path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" /></svg>
);
export const Sun = () => (
  <svg {...base} className="sun"><circle cx="8" cy="8" r="3" /><path d="M8 1.2v1.4M8 13.4v1.4M1.2 8h1.4M13.4 8h1.4M3.2 3.2l1 1M11.8 11.8l1 1M3.2 12.8l1-1M11.8 4.2l1-1" /></svg>
);
export const Moon = () => (
  <svg {...base} className="moon"><path d="M13.5 9.6A6 6 0 0 1 6.4 2.5a5.8 5.8 0 1 0 7.1 7.1Z" /></svg>
);
