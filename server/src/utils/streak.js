const DAY_MS = 24 * 60 * 60 * 1000;

const toDateString = (date = new Date()) => date.toISOString().slice(0, 10);

const shiftDay = (dateString, n) =>
  toDateString(
    new Date(new Date(`${dateString}T00:00:00Z`).getTime() + n * DAY_MS),
  );

const calculateCurrentStreak = (dates, today = toDateString()) => {
  const done = new Set(dates);
  let cursor = done.has(today) ? today : shiftDay(today, -1);
  let streak = 0;
  while (done.has(cursor)) {
    streak += 1;
    cursor = shiftDay(cursor, -1);
  }
  return streak;
};

const calculateLongestStreak = (dates) => {
  const sorted = [...new Set(dates)].sort();
  let longest = 0;
  let run = 0;
  let previous = null;
  for (const date of sorted) {
    run = previous && shiftDay(previous, 1) === date ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = date;
  }
  return longest;
};

module.exports = {
  toDateString,
  shiftDay,
  calculateCurrentStreak,
  calculateLongestStreak,
};
