const express = require("express");
const { body } = require("express-validator");
const {
  getHabits,
  createHabit,
  updateHabit,
  deleteHabit,
  toggleCheckIn,
  getStats,
} = require("../controllers/habitController");
const { protect } = require("../middleware/auth");
const validate = require("../middleware/validate");
const { toDateString, shiftDay } = require("../utils/streak");

const router = express.Router();

router.use(protect);

const habitRules = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Title is required")
    .isLength({ max: 60 })
    .withMessage("Title cannot exceed 60 characters"),
  body("description")
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage("Description cannot exceed 200 characters"),
];

const toggleRules = [
  body("date")
    .optional()
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage("Date must be in YYYY-MM-DD format")
    .custom((value) => value <= shiftDay(toDateString(), 1))
    .withMessage("Date cannot be in the future"),
];

router.get("/stats", getStats);
router.get("/", getHabits);
router.post("/", habitRules, validate, createHabit);
router.put("/:id", habitRules, validate, updateHabit);
router.delete("/:id", deleteHabit);
router.post("/:id/toggle", toggleRules, validate, toggleCheckIn);

module.exports = router;
