// Hàm thuần cho trang Shadowing (chỉ admin).
// File nghe và transcript của sách chỉ nằm trong trình duyệt của admin, không đưa vào mã nguồn hay máy chủ.

export const TRANSCRIPTS_STORAGE_KEY = "shadowing:transcripts";

const AUDIO_FILE = /\.(mp3|m4a|wav|ogg)$/i;

/** Lọc file âm thanh trong danh sách admin chọn và xếp theo số thứ tự. */
export const toTracks = (files) => Array.from(files || [])
  .filter((file) => AUDIO_FILE.test(file.name))
  .map((file) => ({
    id: file.webkitRelativePath || file.name,
    name: file.name.replace(AUDIO_FILE, ""),
    blob: file,
  }))
  .sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }));

export const sortTracks = (tracks) =>
  [...tracks].sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }));

/** "Mindset_L1_02" khớp với "Transcript 02" trong sách giáo viên. */
export const transcriptNumber = (name) => /_L\d+_(\d+)$/i.exec(name || "")?.[1] || "";

export const loadTranscripts = () => {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(TRANSCRIPTS_STORAGE_KEY) || "{}");
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
};

export const saveTranscripts = (transcripts) => {
  try {
    window.localStorage.setItem(TRANSCRIPTS_STORAGE_KEY, JSON.stringify(transcripts));
    return true;
  } catch {
    return false;
  }
};

export const formatTime = (seconds) => {
  const total = Math.max(0, Math.floor(seconds || 0));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};
