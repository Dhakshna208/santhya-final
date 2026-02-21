const express = require("express");
const Review = require("../models/Review");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", authMiddleware, async (req, res) => {
  try {
    const { exchangeId, reviewedUserId, rating, comment } = req.body;
    if (!exchangeId || !reviewedUserId || !rating) {
      return res.status(400).json({ message: "Exchange, reviewed user, and rating are required" });
    }

    const existingReview = await Review.findOne({
      exchangeId,
      reviewerId: req.user.id
    });

    if (existingReview) {
      return res.status(400).json({ message: "You already reviewed this exchange" });
    }

    const review = await Review.create({
      exchangeId,
      reviewedUserId,
      rating,
      comment: comment || "",
      reviewerId: req.user.id
    });

    const reviewedUser = await User.findById(reviewedUserId);
    if (reviewedUser) {
      const newTotalReviews = reviewedUser.totalReviews + 1;
      const newRating =
        (reviewedUser.rating * reviewedUser.totalReviews + rating) / newTotalReviews;
      reviewedUser.rating = Number(newRating.toFixed(2));
      reviewedUser.totalReviews = newTotalReviews;
      await reviewedUser.save();
    }

    return res.status(201).json(review);
  } catch (error) {
    return res.status(500).json({ message: "Failed to submit review" });
  }
});

module.exports = router;
