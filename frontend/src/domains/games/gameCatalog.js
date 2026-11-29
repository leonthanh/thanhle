import sunnyImage from "./assets/weather-memory-match/sunny.jpg";

export const GAME_LEVELS = [
  {
    id: "ix",
    label: "IX",
    children: [
      { id: "ix-band-3-5-4-5", label: "Band 3.5-4.5" },
      { id: "ix-band-4-5", label: "Band 4-5" },
      { id: "ix-band-5-6-5", label: "Band 5-6.5" },
      { id: "ix-band-6-5-7-5", label: "Band 6.5-7.5" },
    ],
  },
  { id: "gateway", label: "Gateway" },
  {
    id: "prepare",
    label: "Prepare",
    children: [
      { id: "prepare-1", label: "Prepare 1" },
      { id: "prepare-2", label: "Prepare 2" },
      { id: "prepare-3", label: "Prepare 3" },
      { id: "prepare-4", label: "Prepare 4" },
    ],
  },
  {
    id: "orange",
    label: "Orange",
    children: [
      { id: "orange-ket", label: "KET" },
      { id: "orange-pet", label: "PET" },
      { id: "orange-flyers", label: "Flyers" },
      { id: "orange-movers", label: "Movers" },
      { id: "orange-starters", label: "Starters" },
    ],
  },
  { id: "general", label: "General" },
];

export const GAMES = [
  {
    id: "ielts-sentence-builder",
    title: "IELTS Sentence Builder",
    description: "Reorder word cards, practise pronunciation, and build IELTS-level sentences.",
    level: "ix",
    sublevel: "band-4-5",
    previewEmoji: "🧩",
    previewLabel: "Build correct sentences",
    questionCount: 10,
    activityLabel: "Sentence building",
  },
  {
    id: "weather-memory-match",
    title: "Weather Memory Match",
    description: "Match weather pictures with words and practise saying them aloud.",
    level: "orange",
    sublevel: "starters",
    image: sunnyImage,
    imageAlt: "Weather picture card from Weather Memory Match",
    pairCount: 6,
  },
];

export const getGamesForLevel = (games, levelId) => {
  if (levelId === "all") return games;
  const parentWithChild = GAME_LEVELS.find((level) => (
    level.children?.some((child) => child.id === levelId)
  ));
  if (parentWithChild) {
    const sublevel = levelId.slice(parentWithChild.id.length + 1);
    return games.filter((game) => game.level === parentWithChild.id && game.sublevel === sublevel);
  }
  return games.filter((game) => game.level === levelId);
};

export const getGameLevelLabel = (game) => {
  const level = GAME_LEVELS.find((item) => item.id === game.level);
  const sublevel = level?.children?.find((item) => item.id === `${game.level}-${game.sublevel}`);
  return sublevel ? `${level.label} · ${sublevel.label}` : level?.label || "Games";
};
