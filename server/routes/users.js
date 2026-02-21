const express = require("express");
const User = require("../models/User");
const Request = require("../models/Request");
const Exchange = require("../models/Exchange");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/me", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.json(user);
  } catch (error) {
    return res.status(500).json({ message: "Failed to load profile" });
  }
});

router.get("/me/requests", authMiddleware, async (req, res) => {
  try {
    const requests = await Request.find({ postedBy: req.user.id })
      .sort({ createdAt: -1 })
      .populate("acceptedBy", "name");
    return res.json(requests);
  } catch (error) {
    return res.status(500).json({ message: "Failed to load requests" });
  }
});

router.get("/me/exchanges", authMiddleware, async (req, res) => {
  try {
    const exchanges = await Exchange.find({
      $or: [{ requesterId: req.user.id }, { helperId: req.user.id }]
    })
      .populate("requestId")
      .populate("requesterId", "name")
      .populate("helperId", "name")
      .sort({ createdAt: -1 });
    return res.json(exchanges);
  } catch (error) {
    return res.status(500).json({ message: "Failed to load exchanges" });
  }
});

router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select(
      "name skills location rating credits"
    );
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.json(user);
  } catch (error) {
    return res.status(500).json({ message: "Failed to load user" });
  }
});

module.exports = router;
