export const checkAnswer = (item, value) => {
  if (item.type === "order") return item.answers.includes(value);
  // multi: chọn đúng và đủ, không kể thứ tự
  if (item.type === "multi") return value.length === item.answer.length && value.every((v) => item.answer.includes(v));
  return value === item.answer;
};

export const countWords = (text) => (text.trim() ? text.trim().split(/\s+/).length : 0);

/** Xáo trộn Fisher-Yates, không sửa mảng gốc. */
export const shuffle = (list, random = Math.random) => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};
