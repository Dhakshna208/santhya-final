const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema({
  exchangeId: { type: mongoose.Schema.Types.ObjectId, ref: "Exchange", required: true },
  reviewerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  reviewedUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  rating: { type: Number, min: 1, max: 5, required: true },
  comment: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Review", reviewSchema);
