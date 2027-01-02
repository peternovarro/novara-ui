import * as React from "react";

/** Drawn on a 24 grid with one line weight, so they sit together. */
const PATHS = {
  home: "M4 11l8-7 8 7v9h-5.5v-5.5h-5V20H4z",
  search: "M10.5 4a6.5 6.5 0 110 13 6.5 6.5 0 010-13zM15.3 15.3L20 20",
  menu: "M4 7h16M4 12h16M4 17h16",
  close: "M6 6l12 12M18 6L6 18",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  check: "M5 12.5l4.5 4.5L19 7.5",
  "arrow-right": "M4 12h16M14 6l6 6-6 6",
  "arrow-left": "M20 12H4M10 6l-6 6 6 6",
  "arrow-up": "M12 20V4M6 10l6-6 6 6",
  "arrow-down": "M12 4v16M6 14l6 6 6-6",
  "chevron-right": "M9 5l7 7-7 7",
  "chevron-left": "M15 5l-7 7 7 7",
  "chevron-down": "M5 9l7 7 7-7",
  phone: "M6.5 4h3l1.5 4.5-2 1.5a11 11 0 005 5l1.5-2 4.5 1.5v3a2 2 0 01-2.2 2A16 16 0 014.5 6.2 2 2 0 016.5 4z",
  mail: "M4 6h16v12H4zM4 7l8 6.5L20 7",
  message: "M4 5h16v11.5H10L5.5 20v-3.5H4z",
  calendar: "M5 6h14v14H5zM5 10.5h14M8.5 3.5V7M15.5 3.5V7",
  clock: "M12 4a8 8 0 110 16 8 8 0 010-16zM12 8v4.5l3 2",
  map: "M9 4L3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4zM9 4v14M15 6v14",
  pin: "M12 21c4.5-5 6.5-8 6.5-11a6.5 6.5 0 00-13 0c0 3 2 6 6.5 11zM12 7.7a2.3 2.3 0 110 4.6 2.3 2.3 0 010-4.6z",
  user: "M12 4a4 4 0 110 8 4 4 0 010-8zM4.5 20.5c.7-3.7 3.5-5.5 7.5-5.5s6.8 1.8 7.5 5.5",
  users: "M9 5a3.5 3.5 0 110 7 3.5 3.5 0 010-7zM2.5 19.5c.6-3.2 3-4.8 6.5-4.8s5.9 1.6 6.5 4.8M15.5 5.3a3.5 3.5 0 010 6.4M17.5 15c2.2.6 3.6 2.1 4 4.5",
  heart: "M12 20C6 15.5 3.5 12.5 3.5 9A4.5 4.5 0 0112 7a4.5 4.5 0 018.5 2c0 3.5-2.5 6.5-8.5 11z",
  star: "M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z",
  bag: "M5.5 8h13l1 12.5h-15zM8.5 10.5V7a3.5 3.5 0 017 0v3.5",
  card: "M3.5 6h17v12.5h-17zM3.5 10.5h17M7 15h3.5",
  tag: "M4 4h8l8.5 8.5-8 8L4 12zM8 7.9v.2",
  gift: "M4.5 11.5h15v9h-15zM3.5 7.5h17v4h-17zM12 7.5v13M12 7.5C9 7.5 7.5 6.5 7.5 5A1.8 1.8 0 0112 5.5M12 7.5c3 0 4.5-1 4.5-2.5A1.8 1.8 0 0012 5.5",
  camera: "M3.5 7.5h4L9 5h6l1.5 2.5h4v12h-17zM12 10a3.5 3.5 0 110 7 3.5 3.5 0 010-7z",
  image: "M4 5h16v14H4zM4 16l4.5-4.5 4 4L15 13l5 4.5M15.5 8.7a.8.8 0 110 1.6.8.8 0 010-1.6z",
  file: "M6 3.5h8l4.5 4.5v12.5H6zM14 3.5V8h4.5M9.5 12.5h5M9.5 16h5",
  download: "M12 4v11M7 10.5l5 5 5-5M4.5 20h15",
  upload: "M12 16V5M7 9.5l5-5 5 5M4.5 20h15",
  share: "M17 4a2.3 2.3 0 110 4.6A2.3 2.3 0 0117 4zM6.5 9.7a2.3 2.3 0 110 4.6 2.3 2.3 0 010-4.6zM17 15.4a2.3 2.3 0 110 4.6 2.3 2.3 0 010-4.6zM8.6 10.9L15 7.4M8.6 13.1l6.4 3.5",
  link: "M10 14a4 4 0 005.7 0l3-3A4 4 0 0013 5.3l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1",
  settings: "M4 7.5h9M17.5 7.5H20M4 16.5h2.5M11 16.5h9M15.2 5.3a2.2 2.2 0 110 4.4 2.2 2.2 0 010-4.4zM8.8 14.3a2.2 2.2 0 110 4.4 2.2 2.2 0 010-4.4z",
  bell: "M12 3.5a5.5 5.5 0 015.5 5.5c0 5 2 6.5 2 7.5h-15c0-1 2-2.5 2-7.5A5.5 5.5 0 0112 3.5zM10 20a2.2 2.2 0 004 0",
  lock: "M5.5 11h13v9.5h-13zM8.5 11V7.5a3.5 3.5 0 017 0V11",
  eye: "M2.5 12C5 7.5 8.2 5.5 12 5.5s7 2 9.5 6.5c-2.5 4.5-5.7 6.5-9.5 6.5S5 16.5 2.5 12zM12 9.3a2.7 2.7 0 110 5.4 2.7 2.7 0 010-5.4z",
  info: "M12 4a8 8 0 110 16 8 8 0 010-16zM12 11v5M12 8v.1",
  alert: "M12 4l9 16H3zM12 10v4.5M12 17.2v.1",
  trash: "M4.5 7h15M9 7V4.5h6V7M6.5 7l1 13.5h9l1-13.5M10.5 11v5.5M13.5 11v5.5",
  edit: "M4.5 19.5l1-4.5L16 4.5l3.5 3.5L9 18.5zM13.5 7l3.5 3.5",
  filter: "M4 6h16M7 12h10M10 18h4",
  sun: "M12 8a4 4 0 110 8 4 4 0 010-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4",
  moon: "M19.5 14.5A8 8 0 019.5 4.5a8 8 0 1010 10z",
  play: "M7.5 5l11 7-11 7z",
  pause: "M8 5v14M16 5v14",
  chart: "M4 4v16h16M8.5 16v-4M13 16V8M17.5 16v-6",
  wrench: "M20 7a5 5 0 01-6.6 5.4L7 18.8a2 2 0 01-2.8-2.8l6.4-6.4A5 5 0 0116 3l-2.8 2.8 2 3L18 8z",
  leaf: "M5 19c0-9 4.5-14 15-14.5C20 15 15 19.5 8 18M5 20.5c1.5-4.5 4-7.5 8-9.5",
  boat: "M3.5 15h17l-2.5 5H6zM12 3v12M12 5l6 7.5h-6M10 7.5L6.5 12.5H10",
} as const;

export type IconName = keyof typeof PATHS;
export const ICONS = Object.keys(PATHS) as IconName[];

export interface IconProps extends Omit<React.SVGAttributes<SVGSVGElement>, "name"> {
  /** One of the names in ICONS, or your own path drawn on a 24 by 24 grid. */
  name: IconName | (string & {});
  /** Width and height. A number is pixels. Left out, it follows the text around it. */
  size?: number | string;
  /** Thickness of the line. */
  weight?: number;
  /** Say this if the icon stands alone. Beside words, leave it out and screen readers skip it. */
  label?: string;
}

/** A small family of line icons. Plain names, so a menu made from data can have them too. */
export function Icon({ name, size = "1.25em", weight = 1.75, label, ...rest }: IconProps) {
  const path = Object.hasOwn(PATHS, name) ? PATHS[name as IconName] : name;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} {...rest}>
      <path d={path} />
    </svg>
  );
}
