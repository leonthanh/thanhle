export const checkAnswer = (item, value) =>
  item.type === "order" ? item.answers.includes(value) : value === item.answer;

/** Xáo trộn Fisher-Yates, không sửa mảng gốc. */
export const shuffle = (list, random = Math.random) => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};
