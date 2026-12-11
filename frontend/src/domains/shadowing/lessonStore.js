// Điểm cao nhất và câu đánh dấu lưu ngay trên máy đang học (chưa đồng bộ giữa các máy)
const keyFor = (lessonId) => `lesson:${lessonId}`;

export const loadLessonState = (lessonId) => {
  try {
    const saved = JSON.parse(localStorage.getItem(keyFor(lessonId)));
    return { best: saved?.best || {}, flags: saved?.flags || [] };
  } catch {
    return { best: {}, flags: [] };
  }
};

export const saveLessonState = (lessonId, state) => {
  try {
    localStorage.setItem(keyFor(lessonId), JSON.stringify(state));
  } catch {
    // bộ nhớ trình duyệt đầy hoặc bị chặn: bỏ qua, bài vẫn làm được
  }
};


export const loadDraft = (key) => {
  try {
    return localStorage.getItem(key) || "";
  } catch {
    return "";
  }
};

export const saveDraft = (key, text) => {
  try {
    localStorage.setItem(key, text);
  } catch {
    // bộ nhớ trình duyệt đầy hoặc bị chặn: bỏ qua, vẫn viết được
  }
};

// Trang đang đọc dở của mỗi unit, và unit đọc gần nhất để "Học tiếp"
const LAST_READING = "reader:last";

export const loadReadingPage = (lessonId) => {
  try {
    return Number(localStorage.getItem(`reader:${lessonId}`)) || 0;
  } catch {
    return 0;
  }
};

export const loadLastReading = () => {
  try {
    return JSON.parse(localStorage.getItem(LAST_READING));
  } catch {
    return null;
  }
};

export const saveReading = (lesson, index) => {
  try {
    localStorage.setItem(`reader:${lesson.id}`, String(index));
    localStorage.setItem(LAST_READING, JSON.stringify({ id: lesson.id, book: lesson.book, unit: lesson.unit, index }));
  } catch {
    // bộ nhớ trình duyệt đầy hoặc bị chặn: bỏ qua, sách vẫn đọc được
  }
};
