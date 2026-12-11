// Hàm thuần cho trang Shadowing (chỉ admin).

// Nghe thêm một chút sau từ cuối, vì mốc của Whisper hay cắt sát
const TAIL_SECONDS = 0.2;

export const formatTime = (seconds) => {
  const total = Math.max(0, Math.floor(seconds || 0));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

/** "Mindset_L1_02" → "Track 2" */
export const trackLabel = (id) => {
  const number = /(\d+)$/.exec(id || "")?.[1];
  return number ? `Track ${Number(number)}` : id;
};

// Mục cuối cùng đã bắt đầu tại thời điểm `time` (danh sách xếp theo thời gian)
const lastStarted = (items, time) => {
  let found = -1;
  for (let i = 0; i < items.length && items[i].start <= time; i += 1) found = i;
  return found;
};

/** Câu và từ đang đọc; giữ nguyên trong lúc ngừng giữa hai từ. */
export const findActive = (sentences, time) => {
  const sentence = lastStarted(sentences, time);
  const word = sentence < 0 ? -1 : lastStarted(sentences[sentence].words, time);
  return { sentence, word };
};

/** Khoảng phát từ câu `from` đến câu `to` (hai chỉ số theo thứ tự bất kỳ). */
export const sentenceRange = (sentences, from, to = from) => {
  const first = Math.min(from, to);
  const last = Math.max(from, to);
  const next = sentences[last + 1];
  const end = sentences[last].end + TAIL_SECONDS;
  return {
    first,
    last,
    start: sentences[first].start,
    end: next ? Math.max(sentences[last].end, Math.min(end, next.start)) : end,
  };
};
