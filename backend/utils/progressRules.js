// Luật XP / level / streak / huy hiệu. Hàm thuần, không đụng DB để dễ test.

const VN_OFFSET_MS = 7 * 60 * 60 * 1000; // Asia/Ho_Chi_Minh (UTC+7, không DST)
const DAILY_XP_CAP = 300;
const GAME_BASE_XP = 10;
const GAME_ACCURACY_XP = 20;
// Lần chơi thứ n của cùng một game trong ngày nhân hệ số này (giảm dần để không cày một game).
const REPEAT_MULTIPLIERS = [1, 0.5, 0.25];
const REPEAT_FLOOR_MULTIPLIER = 0.1;

const TEST_BASE_XP = 20;
const TEST_ACCURACY_XP = 30;
const WRITING_TEST_XP = 25;

const STREAK_BONUS = Object.freeze({ 3: 15, 7: 40, 30: 200 });

const BADGES = Object.freeze([
  { key: "first_game", title: "First Steps", description: "Finish your first game", icon: "🌱", check: (s) => s.gamesPlayed >= 1 },
  { key: "games_10", title: "Game Fan", description: "Finish 10 games", icon: "🎮", check: (s) => s.gamesPlayed >= 10 },
  { key: "games_50", title: "Game Master", description: "Finish 50 games", icon: "🏆", check: (s) => s.gamesPlayed >= 50 },
  { key: "first_test", title: "Test Taker", description: "Complete your first test", icon: "📝", check: (s) => s.testsCompleted >= 1 },
  { key: "tests_5", title: "Test Champion", description: "Complete 5 tests", icon: "🎯", check: (s) => s.testsCompleted >= 5 },
  { key: "perfect_score", title: "Perfect!", description: "Get every answer right in a game", icon: "💯", check: (s) => s.lastEventPerfect === true },
  { key: "streak_3", title: "3-Day Streak", description: "Learn 3 days in a row", icon: "🔥", check: (s) => s.longestStreak >= 3 },
  { key: "streak_7", title: "7-Day Streak", description: "Learn 7 days in a row", icon: "⚡", check: (s) => s.longestStreak >= 7 },
  { key: "streak_30", title: "30-Day Streak", description: "Learn 30 days in a row", icon: "🚀", check: (s) => s.longestStreak >= 30 },
  { key: "xp_100", title: "100 XP", description: "Earn 100 XP", icon: "⭐", check: (s) => s.totalXp >= 100 },
  { key: "xp_500", title: "500 XP", description: "Earn 500 XP", icon: "🌟", check: (s) => s.totalXp >= 500 },
  { key: "xp_2000", title: "2000 XP", description: "Earn 2000 XP", icon: "👑", check: (s) => s.totalXp >= 2000 },
]);

const BADGE_BY_KEY = Object.freeze(Object.fromEntries(BADGES.map((b) => [b.key, b])));

const toDateKey = (date = new Date()) =>
  new Date(date.getTime() + VN_OFFSET_MS).toISOString().slice(0, 10);

const dayDiff = (fromKey, toKey) => {
  const a = Date.parse(`${fromKey}T00:00:00Z`);
  const b = Date.parse(`${toKey}T00:00:00Z`);
  return Math.round((b - a) / 86400000);
};

// Thứ Hai đầu tuần (theo giờ VN) của một dateKey.
const weekStartKey = (dateKey) => {
  const d = new Date(`${dateKey}T00:00:00Z`);
  const mondayOffset = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - mondayOffset);
  return d.toISOString().slice(0, 10);
};

// level 1 từ 0 XP; cứ thêm XP_PER_LEVEL thì lên một level.
const XP_PER_LEVEL = 100;
const xpForLevel = (level) => XP_PER_LEVEL * (Math.max(1, level) - 1);
const levelFromXp = (xp) => Math.floor(Math.max(0, xp) / XP_PER_LEVEL) + 1;

const levelProgress = (xp) => {
  const level = levelFromXp(xp);
  const floor = xpForLevel(level);
  const next = xpForLevel(level + 1);
  return { level, xpIntoLevel: xp - floor, xpForNextLevel: next - floor };
};

const sanitizeCount = (value, max = 1000) => {
  const n = Math.floor(Number(value));
  return Number.isFinite(n) ? Math.min(Math.max(n, 0), max) : 0;
};

const calcGameXp = ({ correct, total, timesPlayedTodayForGame = 0 }) => {
  const safeTotal = sanitizeCount(total);
  const safeCorrect = Math.min(sanitizeCount(correct), safeTotal);
  const accuracy = safeTotal > 0 ? safeCorrect / safeTotal : 0;
  const raw = GAME_BASE_XP + Math.round(GAME_ACCURACY_XP * accuracy);
  const multiplier =
    REPEAT_MULTIPLIERS[timesPlayedTodayForGame] ?? REPEAT_FLOOR_MULTIPLIER;
  return {
    xp: Math.max(1, Math.round(raw * multiplier)),
    accuracy,
    perfect: safeTotal > 0 && safeCorrect === safeTotal,
    correct: safeCorrect,
    total: safeTotal,
  };
};

// Bài thi có điểm: 20 XP + tối đa 30 XP theo độ chính xác. Writing (chấm tay): cố định.
const calcTestXp = ({ correct, total, graded = true }) => {
  if (!graded) return { xp: WRITING_TEST_XP, accuracy: null, perfect: false };
  const safeTotal = sanitizeCount(total, 100000);
  const safeCorrect = Math.min(sanitizeCount(correct, 100000), safeTotal);
  const accuracy = safeTotal > 0 ? safeCorrect / safeTotal : 0;
  return {
    xp: TEST_BASE_XP + Math.round(TEST_ACCURACY_XP * accuracy),
    accuracy,
    perfect: safeTotal > 0 && safeCorrect === safeTotal,
  };
};

// Trả về streak mới và XP thưởng nếu chạm mốc.
const advanceStreak = ({ currentStreak = 0, longestStreak = 0, lastActiveDate = null }, todayKey) => {
  if (lastActiveDate === todayKey) {
    return { currentStreak, longestStreak, bonusXp: 0, changed: false };
  }
  const gap = lastActiveDate ? dayDiff(lastActiveDate, todayKey) : null;
  const next = gap === 1 ? currentStreak + 1 : 1;
  return {
    currentStreak: next,
    longestStreak: Math.max(longestStreak, next),
    bonusXp: STREAK_BONUS[next] || 0,
    changed: true,
  };
};

// Streak hiển thị: nếu bỏ lỡ hơn 1 ngày thì coi như đã về 0.
const effectiveStreak = ({ currentStreak = 0, lastActiveDate = null }, todayKey) => {
  if (!lastActiveDate) return 0;
  return dayDiff(lastActiveDate, todayKey) > 1 ? 0 : currentStreak;
};

const newlyEarnedBadges = (stats, alreadyEarnedKeys = []) => {
  const earned = new Set(alreadyEarnedKeys);
  return BADGES.filter((b) => !earned.has(b.key) && b.check(stats));
};

const publicBadge = ({ key, title, description, icon }) => ({ key, title, description, icon });

module.exports = {
  DAILY_XP_CAP,
  BADGES,
  BADGE_BY_KEY,
  toDateKey,
  dayDiff,
  weekStartKey,
  xpForLevel,
  levelFromXp,
  levelProgress,
  calcGameXp,
  calcTestXp,
  advanceStreak,
  effectiveStreak,
  newlyEarnedBadges,
  publicBadge,
};
