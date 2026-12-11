const rules = require("../utils/progressRules");

describe("progress rules", () => {
  test("every level needs 100 XP", () => {
    expect(rules.levelFromXp(0)).toBe(1);
    expect(rules.levelFromXp(99)).toBe(1);
    expect(rules.levelFromXp(100)).toBe(2);
    expect(rules.levelFromXp(250)).toBe(3);
    expect(rules.levelProgress(30)).toEqual({ level: 1, xpIntoLevel: 30, xpForNextLevel: 100 });
    expect(rules.levelProgress(175)).toEqual({ level: 2, xpIntoLevel: 75, xpForNextLevel: 100 });
  });

  test("game xp rewards accuracy and decays on repeats", () => {
    expect(rules.calcGameXp({ correct: 10, total: 10 }).xp).toBe(30);
    expect(rules.calcGameXp({ correct: 0, total: 10 }).xp).toBe(10);
    expect(rules.calcGameXp({ correct: 10, total: 10, timesPlayedTodayForGame: 1 }).xp).toBe(15);
    expect(rules.calcGameXp({ correct: 10, total: 10, timesPlayedTodayForGame: 2 }).xp).toBe(8);
    expect(rules.calcGameXp({ correct: 10, total: 10, timesPlayedTodayForGame: 9 }).xp).toBe(3);
  });

  test("game xp ignores impossible client numbers", () => {
    const r = rules.calcGameXp({ correct: 999, total: 5 });
    expect(r.correct).toBe(5);
    expect(r.xp).toBe(30);
    expect(rules.calcGameXp({ correct: 3, total: 0 }).perfect).toBe(false);
  });

  test("streak continues, resets and awards milestones", () => {
    expect(rules.advanceStreak({}, "2026-12-02")).toMatchObject({ currentStreak: 1, bonusXp: 0 });
    const cont = rules.advanceStreak(
      { currentStreak: 2, longestStreak: 2, lastActiveDate: "2026-12-01" },
      "2026-12-02"
    );
    expect(cont).toMatchObject({ currentStreak: 3, longestStreak: 3, bonusXp: 15 });
    const same = rules.advanceStreak(
      { currentStreak: 3, longestStreak: 3, lastActiveDate: "2026-12-02" },
      "2026-12-02"
    );
    expect(same).toMatchObject({ currentStreak: 3, bonusXp: 0, changed: false });
    const broken = rules.advanceStreak(
      { currentStreak: 5, longestStreak: 5, lastActiveDate: "2026-11-29" },
      "2026-12-02"
    );
    expect(broken).toMatchObject({ currentStreak: 1, longestStreak: 5 });
  });

  test("effective streak shows 0 after a missed day", () => {
    expect(rules.effectiveStreak({ currentStreak: 4, lastActiveDate: "2026-12-01" }, "2026-12-02")).toBe(4);
    expect(rules.effectiveStreak({ currentStreak: 4, lastActiveDate: "2026-11-30" }, "2026-12-02")).toBe(0);
  });

  test("date keys use Vietnam time and weeks start on Monday", () => {
    expect(rules.toDateKey(new Date("2026-12-01T17:30:00Z"))).toBe("2026-12-02");
    expect(rules.weekStartKey("2026-12-02")).toBe("2026-11-30");
    expect(rules.weekStartKey("2026-11-29")).toBe("2026-11-23");
  });

  test("badges are awarded once", () => {
    const stats = { gamesPlayed: 1, longestStreak: 1, totalXp: 30, lastEventPerfect: true };
    expect(rules.newlyEarnedBadges(stats).map((b) => b.key)).toEqual(["first_game", "perfect_score"]);
    expect(rules.newlyEarnedBadges(stats, ["first_game"]).map((b) => b.key)).toEqual(["perfect_score"]);
  });

  test("test xp rewards accuracy and gives writing a flat amount", () => {
    expect(rules.calcTestXp({ correct: 40, total: 40 })).toMatchObject({ xp: 50, perfect: true });
    expect(rules.calcTestXp({ correct: 20, total: 40 }).xp).toBe(35);
    expect(rules.calcTestXp({ correct: 0, total: 0 }).xp).toBe(20);
    expect(rules.calcTestXp({ graded: false }).xp).toBe(25);
  });

  test("test badges use testsCompleted", () => {
    const stats = { gamesPlayed: 0, longestStreak: 0, totalXp: 0, testsCompleted: 5 };
    expect(rules.newlyEarnedBadges(stats).map((b) => b.key)).toEqual(["first_test", "tests_5"]);
  });
});
