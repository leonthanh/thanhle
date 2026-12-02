const { nextState, isDue, addDays } = require("../utils/leitner");

describe("leitner mistake notebook", () => {
  const today = "2026-12-02";

  test("a wrong answer goes to box 0 and is due tomorrow", () => {
    expect(nextState(null, false, today)).toEqual({
      box: 0, nextReviewDate: "2026-12-03", wrongCount: 1, mastered: false,
    });
  });

  test("a correct answer for an unknown item is ignored", () => {
    expect(nextState(null, true, today)).toBeNull();
  });

  test("correct answers climb the boxes with growing gaps", () => {
    let item = nextState(null, false, today);
    const gaps = [];
    for (let i = 0; i < 4; i += 1) {
      item = nextState(item, true, today);
      gaps.push(item.nextReviewDate);
    }
    expect(gaps).toEqual(["2026-12-05", "2026-12-09", "2026-12-16", "2027-01-01"]);
    expect(item.box).toBe(4);
  });

  test("after the last box the item is mastered and never due", () => {
    let item = { box: 4, wrongCount: 2, nextReviewDate: today, mastered: false };
    item = nextState(item, true, today);
    expect(item).toMatchObject({ mastered: true, nextReviewDate: null });
    expect(isDue(item, "2099-01-01")).toBe(false);
  });

  test("a wrong answer resets progress and counts the mistake", () => {
    const item = nextState({ box: 3, wrongCount: 2, nextReviewDate: today, mastered: false }, false, today);
    expect(item).toMatchObject({ box: 0, wrongCount: 3, nextReviewDate: "2026-12-03" });
  });

  test("due check and month rollover", () => {
    expect(isDue({ mastered: false, nextReviewDate: "2026-12-02" }, today)).toBe(true);
    expect(isDue({ mastered: false, nextReviewDate: "2026-12-03" }, today)).toBe(false);
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });
});
