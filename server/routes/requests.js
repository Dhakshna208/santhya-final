const express = require("express");
const Request = require("../models/Request");
const Exchange = require("../models/Exchange");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", authMiddleware, async (req, res) => {
  try {
    const { title, description, category, urgency, location } = req.body;

    if (!title || !description || !category || !urgency || !location) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const request = await Request.create({
      title,
      description,
      category,
      urgency,
      location,
      postedBy: req.user.id
    });

    const populatedRequest = await request.populate("postedBy", "name rating skills");
    const io = req.app.get("io");
    io.emit("new_request", populatedRequest);

    return res.status(201).json(populatedRequest);
  } catch (error) {
    return res.status(500).json({ message: "Failed to create request" });
  }
});

router.get("/", authMiddleware, async (req, res) => {
  try {
    const requests = await Request.find({ status: "open" })
      .populate("postedBy", "name rating skills")
      .sort({ createdAt: -1 });
    return res.json(requests);
  } catch (error) {
    return res.status(500).json({ message: "Failed to load requests" });
  }
});

router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const request = await Request.findById(req.params.id).populate(
      "postedBy",
      "name rating skills"
    );
    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }
    return res.json(request);
  } catch (error) {
    return res.status(500).json({ message: "Failed to load request" });
  }
});

router.post("/:id/accept", authMiddleware, async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (request.status !== "open") {
      return res.status(400).json({ message: "Request is no longer open" });
    }

    if (request.postedBy.toString() === req.user.id) {
      return res.status(400).json({ message: "You cannot accept your own request" });
    }

    request.status = "accepted";
    request.acceptedBy = req.user.id;
    await request.save();

    const exchange = await Exchange.create({
      requestId: request._id,
      requesterId: request.postedBy,
      helperId: req.user.id
    });

    const io = req.app.get("io");
    io.emit("request_accepted", {
      exchangeId: exchange._id,
      requesterId: request.postedBy,
      helperId: req.user.id
    });

    return res.status(201).json(exchange);
  } catch (error) {
    return res.status(500).json({ message: "Failed to accept request" });
  }
});

router.patch("/:id/start", authMiddleware, async (req, res) => {
  try {
    const exchange = await Exchange.findOne({ requestId: req.params.id });
    if (!exchange) {
      return res.status(404).json({ message: "Exchange not found" });
    }

    exchange.status = "started";
    await exchange.save();

    const request = await Request.findById(req.params.id);
    if (request) {
      request.status = "in-progress";
      await request.save();
    }

    const io = req.app.get("io");
    io.emit("exchange_started", { exchangeId: exchange._id });

    return res.json(exchange);
  } catch (error) {
    return res.status(500).json({ message: "Failed to start exchange" });
  }
});

router.patch("/:id/complete", authMiddleware, async (req, res) => {
  try {
    const exchange = await Exchange.findOne({ requestId: req.params.id });
    if (!exchange) {
      return res.status(404).json({ message: "Exchange not found" });
    }

    exchange.status = "completed";
    await exchange.save();

    const request = await Request.findById(req.params.id);
    if (request) {
      request.status = "completed";
      await request.save();
    }

    const requester = await User.findById(exchange.requesterId);
    const helper = await User.findById(exchange.helperId);
    if (requester && helper) {
      requester.credits = Math.max(0, requester.credits - exchange.creditsTransferred);
      helper.credits += exchange.creditsTransferred;
      await requester.save();
      await helper.save();
    }

    const io = req.app.get("io");
    io.emit("exchange_completed", { exchangeId: exchange._id });

    return res.json(exchange);
  } catch (error) {
    return res.status(500).json({ message: "Failed to complete exchange" });
  }
});

module.exports = router;
