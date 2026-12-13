// Hàm thuần cho Snowy Memory Game.

/** Hai thẻ cho mỗi từ, xáo trộn bằng Fisher-Yates. */
export const buildDeck = (words, random = Math.random) => {
  const cards = words.flatMap((word) => [`${word}#1`, `${word}#2`].map((id) => ({ id, word })));
  for (let i = cards.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
};

/**
 * Chọn số cột và cỡ thẻ vuông lớn nhất vừa khung `width` x `height`.
 * Hàng cuối lẻ thẻ thì bị trừ 10% điểm để ưu tiên lưới đầy đủ.
 */
export const bestGrid = (count, width, height, { gap = 12, min = 60, max = 230 } = {}) => {
  let best = { cols: 2, size: min, score: -1 };
  for (let cols = 2; cols <= 8; cols += 1) {
    const rows = Math.ceil(count / cols);
    const size = Math.min(
      (width - gap * (cols - 1)) / cols,
      (height - gap * (rows - 1) - 8) / rows
    );
    const score = size * (count % cols ? 0.9 : 1);
    if (score > best.score) best = { cols, size, score };
  }
  return { cols: best.cols, size: Math.floor(Math.max(min, Math.min(best.size, max))) };
};

const NO_ARTICLE = new Set(["mom", "dad", "brother", "sister"]);

/** Câu khen khi ghép đúng: "a ball", "Mom", "Brother". */
export const matchMessage = (word) => {
  if (NO_ARTICLE.has(word)) {
    const name = word[0].toUpperCase() + word.slice(1);
    return `Great! ${name}!`;
  }
  return `Great! It's a ${word}!`;
};

export const winnerMessage = (scores, teams) => {
  if (scores[0] === scores[1]) return "It's a tie! Well done!";
  return `${teams[scores[0] > scores[1] ? 0 : 1].name} wins!`;
};
