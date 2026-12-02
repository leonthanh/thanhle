// Ôn lặp lại ngắt quãng kiểu Leitner cho sổ lỗi sai. Hàm thuần, ngày theo giờ VN (YYYY-MM-DD).

// Số ngày chờ trước lần ôn kế tiếp ứng với từng hộp (box 0 = vừa sai).
const BOX_INTERVAL_DAYS = Object.freeze([1, 3, 7, 14, 30]);
const MASTERED_BOX = BOX_INTERVAL_DAYS.length; // vượt hộp cuối = đã thuộc

const addDays = (dateKey, days) => {
  const d = new Date(`${dateKey}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

// Trả về trạng thái mới của một mục sau khi trả lời; null nghĩa là bỏ qua (đúng nhưng chưa từng sai).
const nextState = (existing, isCorrect, todayKey) => {
  if (!isCorrect) {
    return {
      box: 0,
      nextReviewDate: addDays(todayKey, BOX_INTERVAL_DAYS[0]),
      wrongCount: (existing?.wrongCount || 0) + 1,
      mastered: false,
    };
  }
  if (!existing) return null;
  const box = existing.box + 1;
  if (box >= MASTERED_BOX) {
    return { box: MASTERED_BOX, nextReviewDate: null, wrongCount: existing.wrongCount, mastered: true };
  }
  return {
    box,
    nextReviewDate: addDays(todayKey, BOX_INTERVAL_DAYS[box]),
    wrongCount: existing.wrongCount,
    mastered: false,
  };
};

const isDue = (item, todayKey) =>
  !item.mastered && !!item.nextReviewDate && item.nextReviewDate <= todayKey;

module.exports = { BOX_INTERVAL_DAYS, MASTERED_BOX, addDays, nextState, isDue };
