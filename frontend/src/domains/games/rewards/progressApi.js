import { apiPath, authFetch, getStoredUser } from "../../../shared/utils/api";

const JSON_HEADERS = { "Content-Type": "application/json" };

const readJson = async (response) => {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.message || `Request failed (${response.status})`);
  return data;
};

// Chỉ học sinh mới tích XP; giáo viên/admin chơi thử không ghi điểm.
export const canEarnXp = () => getStoredUser()?.role === "student";

export const submitGameResult = ({ gameId, correct, total }) =>
  authFetch(apiPath("progress/event"), {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify({ source: "game", gameId, correct, total }),
  }).then(readJson);

export const fetchMyProgress = () => authFetch(apiPath("progress/me")).then(readJson);

export const updateProgressSettings = (settings) =>
  authFetch(apiPath("progress/me/settings"), {
    method: "PATCH",
    headers: JSON_HEADERS,
    body: JSON.stringify(settings),
  }).then(readJson);

export const fetchLeaderboard = ({ scope = "class", period = "week" } = {}) =>
  authFetch(apiPath(`progress/leaderboard?scope=${scope}&period=${period}`)).then(readJson);

// Sổ lỗi sai + ôn lặp lại ngắt quãng
export const logMistakes = (items) =>
  authFetch(apiPath("mistakes/batch"), {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify({ items }),
  }).then(readJson);

export const fetchMistakeSummary = () => authFetch(apiPath("mistakes/summary")).then(readJson);

export const fetchDueMistakes = (limit = 10, prefix = "") =>
  authFetch(apiPath(`mistakes/due?limit=${limit}${prefix ? `&prefix=${encodeURIComponent(prefix)}` : ""}`)).then(readJson);
