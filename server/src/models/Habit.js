const mongoose = require("mongoose");

const habitSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: [true, "Habit title is required"],
      trim: true,
      maxlength: [60, "Title cannot exceed 60 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [200, "Description cannot exceed 200 characters"],
      default: "",
    },
    completedDates: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true },
);

habitSchema.index({ user: 1 });

module.exports = mongoose.model("Habit", habitSchema);
