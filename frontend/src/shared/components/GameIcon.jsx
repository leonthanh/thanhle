import React from "react";
import "./GameIcon.css";

// Bộ icon line (nét vẽ cùng phong cách icon Navbar) dùng cho toàn bộ khu Games.
// Dùng: <GameIcon name="trophy" size={20} />. Màu theo `currentColor`.

const PATHS = {
  // thành tích / huy hiệu
  sprout: <><path d="M12 21v-9" /><path d="M12 12C12 8 9 6 5 6c0 4 3 6 7 6Z" /><path d="M12 14c0-3 2.5-5 6-5 0 3-2.5 5-6 5Z" /></>,
  gamepad: <><rect x="2.5" y="7" width="19" height="11" rx="5.5" /><path d="M7 10.5v4M5 12.5h4" /><path d="M15.5 11.6h.01M18 13.6h.01" /></>,
  trophy: <><path d="M8 4h8v5a4 4 0 0 1-8 0V4Z" /><path d="M8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4" /><path d="M12 13v4M10 17h4M8.5 20h7" /></>,
  "file-check": <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" /><path d="M14 3v5h5M9 14l2 2 4-4" /></>,
  target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.2" /></>,
  gem: <><path d="M6 4h12l3 5-9 11L3 9l3-5Z" /><path d="M3 9h18M9 4l3 5 3-5M12 20 9 9M12 20l3-11" /></>,
  flame: <path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.500 2-4.500.3 1 .8 1.800 1.600 2.300C10.200 8 11 5.500 12 3Z" />,
  bolt: <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />,
  rocket: <><path d="M12 3c3 2 5 5 5 9l-2 3H9l-2-3c0-4 2-7 5-9Z" /><circle cx="12" cy="10" r="1.600" /><path d="M9 15l-3 2 1 3 3-2M15 15l3 2-1 3-3-2" /></>,
  star: <path d="m12 3 2.700 5.600 6.100.9-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100L3.200 9.500l6.100-.9L12 3Z" />,
  stars: <><path d="m9 4 1.600 3.200 3.400.5-2.500 2.400.6 3.400L9 11.800 5.900 13.500l.6-3.400L4 7.700l3.400-.5L9 4Z" /><path d="m17 12 1 2 2.200.3-1.600 1.600.4 2.200-2-1-2 1 .4-2.200-1.600-1.600 2.200-.3 1-2Z" /></>,
  crown: <path d="M3 8l4.500 4L12 5l4.500 7L21 8l-2 11H5L3 8Z" />,
  medal: <><circle cx="12" cy="15" r="5" /><path d="M8.500 3 12 9.500 15.500 3M12 12.500v5" /></>,
  sparkles: <><path d="M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800L12 3Z" /><path d="M19 15l.8 2.200L22 18l-2.200.8L19 21l-.8-2.200L16 18l2.200-.8L19 15Z" /></>,
  lock: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  school: <><path d="M3 21h18M5 21V10l7-5 7 5v11" /><path d="M9 21v-6h6v6" /></>,
  // game
  notebook: <><path d="M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6V3Z" /><path d="M10 8h6M10 12h6M3 7h3M3 12h3M3 17h3" /></>,
  link: <><path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1" /><path d="M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1" /></>,
  pencil: <><path d="M4 20l1-4L16.500 4.500a2.100 2.100 0 0 1 3 3L8 19l-4 1Z" /><path d="M14 7l3 3" /></>,
  type: <path d="M4 7V5h16v2M12 5v14M9 19h6" />,
  puzzle: <path d="M10 4a2 2 0 1 1 4 0v2h4v4h-2a2 2 0 1 0 0 4h2v4h-4v-2a2 2 0 1 0-4 0v2H6v-4H4a2 2 0 1 1 0-4h2V6h4V4Z" />,
  cloud: <path d="M7 18h10a4 4 0 0 0 0-8 5.500 5.500 0 0 0-10.500 1.500A3.300 3.300 0 0 0 7 18Z" />,
  sound: <><path d="M4 10v4h3.500L12 18V6L7.500 10H4Z" /><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11" /></>,
  "sound-off": <><path d="M4 10v4h3.500L12 18V6L7.500 10H4Z" /><path d="m16 9.500 5 5M21 9.500l-5 5" /></>,
  palette: <><path d="M12 3a9 9 0 1 0 0 18c1.100 0 1.500-.8 1.200-1.700-.4-1 .3-2.300 1.500-2.300H17a4 4 0 0 0 4-4c0-5-4-10-9-10Z" /><path d="M7.500 11h.01M10 7.500h.01M15 7.500h.01" /></>,
  monitor: <><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></>,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  snowflake: <path d="M12 2v20M3.300 7l17.400 10M20.700 7 3.300 17M9 3.500 12 6l3-2.500M9 20.500 12 18l3 2.500" />,
  utensils: <path d="M7 3v18M4.500 3v5a2.500 2.500 0 0 0 5 0V3M17 3c-2 0-3 2.500-3 6s1 4 3 4v8V3Z" />,
  bag: <><path d="M5 8h14l-1 13H6L5 8Z" /><path d="M9 11V7a3 3 0 0 1 6 0v4" /></>,
  music: <><path d="M9 18V5l11-2v13" /><circle cx="6.500" cy="18" r="2.500" /><circle cx="17.500" cy="16" r="2.500" /></>,
  "music-off": <><path d="M9 18V5l11-2v13" /><circle cx="6.500" cy="18" r="2.500" /><circle cx="17.500" cy="16" r="2.500" /><path d="M3 3l18 18" /></>,
  home: <path d="M3 11 12 3l9 8M5 9.500V21h14V9.500M10 21v-6h4v6" />,
  expand: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
  undo: <><path d="M9 14 4 9l5-5" /><path d="M4 9h10a6 6 0 0 1 0 12h-3" /></>,
  gear: <><circle cx="12" cy="12" r="3" /><path d="M12 2.500v3M12 18.500v3M4.500 4.500l2.100 2.100M17.400 17.400l2.100 2.100M2.500 12h3M18.500 12h3M4.500 19.500l2.100-2.100M17.400 6.600l2.100-2.100" /></>,
  check: <path d="M5 12.500l4.500 4.500L19 7.500" />,
  "check-circle": <><circle cx="12" cy="12" r="9" /><path d="M8 12.500l3 3 5-6" /></>,
  "x-circle": <><circle cx="12" cy="12" r="9" /><path d="M9 9l6 6M15 9l-6 6" /></>,
  "arrow-right": <path d="M5 12h14M13 6l6 6-6 6" />,
  "arrow-up-right": <path d="M7 17 17 7M8 7h9v9" />,
  play: <path d="M8 5v14l11-7L8 5Z" />,
  replay: <><path d="M20 11a8 8 0 1 0-2.300 5.700" /><path d="M20 4v7h-7" /></>,
  grid: <><rect x="4" y="4" width="7" height="7" rx="1.500" /><rect x="13" y="4" width="7" height="7" rx="1.500" /><rect x="4" y="13" width="7" height="7" rx="1.500" /><rect x="13" y="13" width="7" height="7" rx="1.500" /></>,
  shuffle: <><path d="M3 7h3c4 0 5 10 9 10h6M3 17h3c1.500 0 2.700-1.500 3.800-3.200M15 7h6" /><path d="m18 4 3 3-3 3M18 14l3 3-3 3" /></>,
  list: <path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  // chủ đề unit
  users: <><circle cx="9" cy="8" r="3" /><path d="M3 20c0-3.300 2.700-6 6-6s6 2.700 6 6" /><circle cx="17" cy="9" r="2.400" /><path d="M16 14.200c3 0 5 2 5 5" /></>,
  ball: <><circle cx="12" cy="12" r="9" /><path d="M3.500 9c4 1 7 4 8.500 12M20.500 15c-4-1-7-4-8.500-12" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></>,
  building: <path d="M5 21V4h9v17M14 9h5v12M3 21h18M8 8h3M8 12h3M8 16h3" />,
  film: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M7 5v14M17 5v14M3 9.500h4M3 14.500h4M17 9.500h4M17 14.500h4" /></>,
  wave: <path d="M2 9c2.500-2 4.500-2 7 0s4.500 2 7 0 4-2 6-1M2 15c2.500-2 4.500-2 7 0s4.500 2 7 0 4-2 6-1" />,
  graduation: <><path d="m2 10 10-5 10 5-10 5-10-5Z" /><path d="M6 12v4c0 1.500 2.700 3 6 3s6-1.500 6-3v-4M22 10v6" /></>,
  briefcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18" /></>,
  plane: <><path d="M21 3 3 10l7 3 3 7 8-17Z" /><path d="m10 13 4-4" /></>,
  heart: <path d="M12 20s-8-4.700-8-10.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8 2.500C20 15.300 12 20 12 20Z" />,
  shield: <><path d="M12 3l8 3v6c0 4.500-3.300 7.800-8 9-4.700-1.200-8-4.500-8-9V6l8-3Z" /><path d="m9 12 2 2 4-4" /></>,
  coin: <><circle cx="12" cy="12" r="9" /><path d="M14.500 9.200c-.5-.8-1.500-1.200-2.500-1.200-1.400 0-2.500.8-2.500 2s1 1.600 2.500 2 2.500.8 2.500 2-1.100 2-2.500 2c-1 0-2-.4-2.500-1.200M12 6v2M12 16v2" /></>,
  pin: <><path d="M12 21s7-5.500 7-11a7 7 0 0 0-14 0c0 5.500 7 11 7 11Z" /><circle cx="12" cy="10" r="2.500" /></>,
  compass: <><circle cx="12" cy="12" r="9" /><path d="m15.500 8.500-2 5-5 2 2-5 5-2Z" /></>,
  train: <><rect x="5" y="3" width="14" height="14" rx="3" /><path d="M5 11h14M9 21l2-4M15 21l-2-4M9 14h.01M15 14h.01" /></>,
  bulb: <><path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 0 0-3.500 10.900c.6.5 1 1.200 1 2.100h5c0-.9.4-1.600 1-2.100A6 6 0 0 0 12 3Z" /></>,
  paw: <><circle cx="7" cy="10" r="1.800" /><circle cx="11" cy="6.500" r="1.800" /><circle cx="16" cy="7.500" r="1.800" /><circle cx="19" cy="12" r="1.800" /><path d="M8 17c0-3 2.500-5 5-5s5 2 4.500 5c-.3 2-2 3-4.500 3s-5-1-5-3Z" /></>,
  smile: <><circle cx="12" cy="12" r="9" /><path d="M8 14c1 1.500 2.400 2.300 4 2.300s3-.8 4-2.300M9 9.500h.01M15 9.500h.01" /></>,
  book: <><path d="M4 19.500A2.500 2.500 0 0 1 6.500 17H20V3H6.500A2.500 2.500 0 0 0 4 5.500v14Z" /><path d="M8 7h8M8 11h6" /></>,
  landmark: <path d="M3 21h18M5 21V10M9 21V10M15 21V10M19 21V10M3 10l9-6 9 6H3Z" />,
  drop: <path d="M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11Z" />,
  ruler: <><path d="M3 17 17 3l4 4L7 21l-4-4Z" /><path d="m7 13 2 2M10 10l2 2M13 7l2 2" /></>,
};

// Huy hiệu (key do backend định nghĩa) -> icon line.
const BADGE_ICONS = {
  first_game: "sprout",
  games_10: "gamepad",
  games_50: "trophy",
  first_test: "file-check",
  tests_5: "target",
  perfect_score: "gem",
  streak_3: "flame",
  streak_7: "bolt",
  streak_30: "rocket",
  xp_100: "star",
  xp_500: "stars",
  xp_2000: "crown",
};

export const badgeIconName = (key) => BADGE_ICONS[key] || "star";

const FILLED = new Set(["play"]);

const GameIcon = ({ name, size = 20, strokeWidth = 1.9, filled = false, className = "" }) => {
  const shape = PATHS[name] || PATHS.star;
  const solid = filled || FILLED.has(name);
  return (
    <svg
      className={`gi ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={solid ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {shape}
    </svg>
  );
};

export default GameIcon;
