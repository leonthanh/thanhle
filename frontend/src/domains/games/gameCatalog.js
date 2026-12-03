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
    id: "ix35-mistake-review",
    hidden: true, // mở từ ô sổ lỗi sai trên trang Games, không hiện thành card
    title: "Mistake Review",
    description: "Practise the words you missed, at the best time to remember them.",
    level: "ix",
    sublevel: "band-3-5-4-5",
    icon: "notebook",
    accent: "amber",
    previewLabel: "Your mistake notebook",
    questionCount: 10,
    activityLabel: "Spaced review",
  },
  {
    id: "ix35-vocab-match",
    title: "Word Match",
    description: "Match English words with Vietnamese meanings from 12 units and hear each word.",
    level: "ix",
    sublevel: "band-3-5-4-5",
    icon: "link",
    accent: "teal",
    previewLabel: "Match words and meanings",
    questionCount: 6,
    activityLabel: "Vocabulary match",
  },
  {
    id: "ix35-gap-fill",
    title: "Fill the Gap",
    description: "Choose the right word to complete each sentence. Build a streak for bonus fun.",
    level: "ix",
    sublevel: "band-3-5-4-5",
    icon: "pencil",
    accent: "violet",
    previewLabel: "Complete the sentence",
    questionCount: 10,
    activityLabel: "Gap fill quiz",
  },
  {
    id: "ix35-spelling",
    title: "Spelling Scramble",
    description: "Listen, read the clue, and put the letters in order to spell IELTS words.",
    level: "ix",
    sublevel: "band-3-5-4-5",
    icon: "type",
    accent: "rose",
    previewLabel: "Spell the word",
    questionCount: 8,
    activityLabel: "Spelling",
  },
  {
    id: "ix45-mistake-review",
    hidden: true, // mở từ ô sổ lỗi sai trên trang Games, không hiện thành card
    title: "Mistake Review",
    description: "Practise the words you missed, at the best time to remember them.",
    level: "ix",
    sublevel: "band-4-5",
    icon: "notebook",
    accent: "amber",
    previewLabel: "Your mistake notebook",
    questionCount: 10,
    activityLabel: "Spaced review",
  },
  {
    id: "ix45-vocab-match",
    title: "Word Match",
    description: "Match English words with Vietnamese meanings from 10 units and hear each word.",
    level: "ix",
    sublevel: "band-4-5",
    icon: "link",
    accent: "teal",
    previewLabel: "Match words and meanings",
    questionCount: 6,
    activityLabel: "Vocabulary match",
  },
  {
    id: "ix45-gap-fill",
    title: "Fill the Gap",
    description: "Choose the right word to complete each sentence. Build a streak for bonus fun.",
    level: "ix",
    sublevel: "band-4-5",
    icon: "pencil",
    accent: "violet",
    previewLabel: "Complete the sentence",
    questionCount: 10,
    activityLabel: "Gap fill quiz",
  },
  {
    id: "ix45-spelling",
    title: "Spelling Scramble",
    description: "Listen, read the clue, and put the letters in order to spell IELTS words.",
    level: "ix",
    sublevel: "band-4-5",
    icon: "type",
    accent: "rose",
    previewLabel: "Spell the word",
    questionCount: 8,
    activityLabel: "Spelling",
  },
  {
    id: "ix56-mistake-review",
    hidden: true, // mở từ ô sổ lỗi sai trên trang Games, không hiện thành card
    title: "Mistake Review",
    description: "Practise the words you missed, at the best time to remember them.",
    level: "ix",
    sublevel: "band-5-6-5",
    icon: "notebook",
    accent: "amber",
    previewLabel: "Your mistake notebook",
    questionCount: 10,
    activityLabel: "Spaced review",
  },
  {
    id: "ix56-vocab-match",
    title: "Word Match",
    description: "Match English words with Vietnamese meanings from 8 units and hear each word.",
    level: "ix",
    sublevel: "band-5-6-5",
    icon: "link",
    accent: "teal",
    previewLabel: "Match words and meanings",
    questionCount: 6,
    activityLabel: "Vocabulary match",
  },
  {
    id: "ix56-gap-fill",
    title: "Fill the Gap",
    description: "Choose the right word to complete each sentence. Build a streak for bonus fun.",
    level: "ix",
    sublevel: "band-5-6-5",
    icon: "pencil",
    accent: "violet",
    previewLabel: "Complete the sentence",
    questionCount: 10,
    activityLabel: "Gap fill quiz",
  },
  {
    id: "ix56-spelling",
    title: "Spelling Scramble",
    description: "Listen, read the clue, and put the letters in order to spell IELTS words.",
    level: "ix",
    sublevel: "band-5-6-5",
    icon: "type",
    accent: "rose",
    previewLabel: "Spell the word",
    questionCount: 8,
    activityLabel: "Spelling",
  },
  {
    id: "ix67-mistake-review",
    hidden: true, // mở từ ô sổ lỗi sai trên trang Games, không hiện thành card
    title: "Mistake Review",
    description: "Practise the words you missed, at the best time to remember them.",
    level: "ix",
    sublevel: "band-6-5-7-5",
    icon: "notebook",
    accent: "amber",
    previewLabel: "Your mistake notebook",
    questionCount: 10,
    activityLabel: "Spaced review",
  },
  {
    id: "ix67-vocab-match",
    title: "Word Match",
    description: "Match English words with Vietnamese meanings from 8 units and hear each word.",
    level: "ix",
    sublevel: "band-6-5-7-5",
    icon: "link",
    accent: "teal",
    previewLabel: "Match words and meanings",
    questionCount: 6,
    activityLabel: "Vocabulary match",
  },
  {
    id: "ix67-gap-fill",
    title: "Fill the Gap",
    description: "Choose the right word to complete each sentence. Build a streak for bonus fun.",
    level: "ix",
    sublevel: "band-6-5-7-5",
    icon: "pencil",
    accent: "violet",
    previewLabel: "Complete the sentence",
    questionCount: 10,
    activityLabel: "Gap fill quiz",
  },
  {
    id: "ix67-spelling",
    title: "Spelling Scramble",
    description: "Listen, read the clue, and put the letters in order to spell IELTS words.",
    level: "ix",
    sublevel: "band-6-5-7-5",
    icon: "type",
    accent: "rose",
    previewLabel: "Spell the word",
    questionCount: 8,
    activityLabel: "Spelling",
  },
  {
    id: "ielts-sentence-builder",
    title: "IELTS Sentence Builder",
    description: "Reorder word cards, practise pronunciation, and build IELTS-level sentences.",
    level: "ix",
    sublevel: "band-4-5",
    icon: "puzzle",
    accent: "sky",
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

// Game `hidden` vẫn chạy được qua /games/:gameId nhưng không hiện trong thư viện.
export const getVisibleGames = (games) => games.filter((game) => !game.hidden);

export const getGamesForLevel = (allGames, levelId) => {
  const games = getVisibleGames(allGames);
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
