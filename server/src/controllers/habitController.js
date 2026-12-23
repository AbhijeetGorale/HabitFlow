const Habit = require("../models/Habit");
const AppError = require("../utils/AppError");
const {
  toDateString,
  calculateCurrentStreak,
  calculateLongestStreak,
} = require("../utils/streak");

const formatHabit = (habit) => {
  const today = toDateString();
  return {
    id: habit._id,
    title: habit.title,
    description: habit.description,
    completedDates: habit.completedDates,
    completedToday: habit.completedDates.includes(today),
    currentStreak: calculateCurrentStreak(habit.completedDates, today),
    longestStreak: calculateLongestStreak(habit.completedDates),
    createdAt: habit.createdAt,
  };
};

const findOwnedHabit = async (id, userId) => {
  const habit = await Habit.findOne({ _id: id, user: userId });
  if (!habit) throw new AppError("Habit not found", 404);
  return habit;
};

const getHabits = async (req, res) => {
  const habits = await Habit.find({ user: req.user._id }).sort({
    createdAt: -1,
  });
  res.json({
    success: true,
    count: habits.length,
    habits: habits.map(formatHabit),
  });
};

const createHabit = async (req, res) => {
  const { title, description } = req.body;
  const habit = await Habit.create({ user: req.user._id, title, description });
  res.status(201).json({ success: true, habit: formatHabit(habit) });
};

const updateHabit = async (req, res) => {
  const habit = await findOwnedHabit(req.params.id, req.user._id);
  if (req.body.title !== undefined) habit.title = req.body.title;
  if (req.body.description !== undefined)
    habit.description = req.body.description;
  await habit.save();
  res.json({ success: true, habit: formatHabit(habit) });
};

const deleteHabit = async (req, res) => {
  const habit = await findOwnedHabit(req.params.id, req.user._id);
  await habit.deleteOne();
  res.json({ success: true, message: "Habit deleted" });
};

const toggleCheckIn = async (req, res) => {
  const habit = await findOwnedHabit(req.params.id, req.user._id);
  const date = req.body.date || toDateString();

  const index = habit.completedDates.indexOf(date);
  if (index === -1) {
    habit.completedDates.push(date);
  } else {
    habit.completedDates.splice(index, 1);
  }
  await habit.save();

  res.json({ success: true, habit: formatHabit(habit) });
};

const getStats = async (req, res) => {
  const habits = await Habit.find({ user: req.user._id });
  const formatted = habits.map(formatHabit);

  res.json({
    success: true,
    stats: {
      totalHabits: formatted.length,
      completedToday: formatted.filter((h) => h.completedToday).length,
      bestCurrentStreak: Math.max(0, ...formatted.map((h) => h.currentStreak)),
      longestStreakEver: Math.max(0, ...formatted.map((h) => h.longestStreak)),
    },
  });
};

module.exports = {
  getHabits,
  createHabit,
  updateHabit,
  deleteHabit,
  toggleCheckIn,
  getStats,
};
