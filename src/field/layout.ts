/** True when the page stacks picture above text. Matches the main media query in main.css. */
export const isStacked = (w: number, h: number) => w < 600 || (w < 860 && h >= w);
