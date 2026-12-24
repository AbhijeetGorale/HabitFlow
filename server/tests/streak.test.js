const {
  calculateCurrentStreak,
  calculateLongestStreak,
  shiftDay,
} = require("../src/utils/streak");

describe("calculateCurrentStreak", () => {
  test("counts consecutive days ending today", () => {
    const dates = ["2026-12-21", "2026-12-22", "2026-12-23"];
    expect(calculateCurrentStreak(dates, "2026-12-23")).toBe(3);
  });

  test("does not break the streak when today is not done yet", () => {
    const dates = ["2026-12-21", "2026-12-22"];
    expect(calculateCurrentStreak(dates, "2026-12-23")).toBe(2);
  });

  test("a missing day ends the streak", () => {
    const dates = ["2026-12-21", "2026-12-23"];
    expect(calculateCurrentStreak(dates, "2026-12-23")).toBe(1);
  });

  test("returns 0 when neither today nor yesterday is done", () => {
    expect(calculateCurrentStreak(["2026-12-20"], "2026-12-23")).toBe(0);
  });

  test("returns 0 for an empty list", () => {
    expect(calculateCurrentStreak([], "2026-12-23")).toBe(0);
  });

  test("ignores duplicate dates", () => {
    const dates = ["2026-12-23", "2026-12-23"];
    expect(calculateCurrentStreak(dates, "2026-12-23")).toBe(1);
  });
});

describe("calculateLongestStreak", () => {
  test("returns 0 for an empty list", () => {
    expect(calculateLongestStreak([])).toBe(0);
  });

  test("finds the longest run when there is a gap", () => {
    const dates = ["2026-12-20", "2026-12-21", "2026-12-23"];
    expect(calculateLongestStreak(dates)).toBe(2);
  });

  test("works when the dates are not in order", () => {
    const dates = ["2026-12-23", "2026-12-21", "2026-12-22"];
    expect(calculateLongestStreak(dates)).toBe(3);
  });

  test("picks the longest of several runs", () => {
    const dates = [
      "2026-12-01",
      "2026-12-02",
      "2026-12-03",
      "2026-12-10",
      "2026-12-11",
    ];
    expect(calculateLongestStreak(dates)).toBe(3);
  });
});

describe("shiftDay", () => {
  test("moves across a year boundary", () => {
    expect(shiftDay("2026-12-31", 1)).toBe("2027-01-01");
  });

  test("moves back across a month boundary", () => {
    expect(shiftDay("2026-03-01", -1)).toBe("2026-02-28");
  });
});
