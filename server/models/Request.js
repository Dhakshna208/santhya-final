const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: {
    type: String,
    enum: ["physical", "technical", "educational", "emotional", "other"],
    required: true
  },
  urgency: {
    type: String,
    enum: ["now", "today", "this week"],
    required: true
  },
  status: {
    type: String,
    enum: ["open", "accepted", "in-progress", "completed"],
    default: "open"
  },
  location: { type: String, default: "" },
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  acceptedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Request", requestSchema);
