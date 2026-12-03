import { shuffle } from "./vocabGameUtils";

// Tách câu thành thẻ từ (dấu câu đi liền từ) và xáo trộn, tránh ra đúng thứ tự gốc.
export const toWordTiles = (sentence, random = Math.random) => {
  const tiles = sentence.split(" ").map((text, id) => ({ id, text }));
  let mixed = shuffle(tiles, random);
  if (tiles.length > 1 && mixed.every((tile, i) => tile.id === i)) {
    mixed = [...mixed.slice(1), mixed[0]];
  }
  return mixed;
};

// So theo chữ, nên hai thẻ trùng chữ đổi chỗ cho nhau vẫn đúng.
export const checkSentence = (sentence, placedWords) => {
  const words = sentence.split(" ");
  const wrongPositions = placedWords
    .map((word, i) => (word === words[i] ? -1 : i))
    .filter((i) => i >= 0);
  return { correct: placedWords.length === words.length && wrongPositions.length === 0, wrongPositions };
};
