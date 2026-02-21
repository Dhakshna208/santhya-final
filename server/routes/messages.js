const express = require("express");
const Message = require("../models/Message");
const Exchange = require("../models/Exchange");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", authMiddleware, async (req, res) => {
  try {
    const { exchangeId, text } = req.body;
    if (!exchangeId || !text) {
      return res.status(400).json({ message: "Exchange ID and text are required" });
    }

    const message = await Message.create({
      exchangeId,
      text,
      senderId: req.user.id
    });

    const populatedMessage = await message.populate("senderId", "name");
    const io = req.app.get("io");

    // Emit to the exchange chat room
    io.to(exchangeId).emit("receive_message", populatedMessage);

    // Emit notification to the other user
    try {
      const exchange = await Exchange.findById(exchangeId);
      if (exchange) {
        const recipientId =
          exchange.requesterId.toString() === req.user.id
            ? exchange.helperId.toString()
            : exchange.requesterId.toString();

        io.to(`user_${recipientId}`).emit("new_notification", {
          type: "message",
          exchangeId: exchangeId,
          senderName: populatedMessage.senderId?.name || "Someone",
          text: text.length > 50 ? text.substring(0, 50) + "..." : text,
          requestTitle: "an exchange",
          timestamp: new Date().toISOString()
        });
      }
    } catch (notifError) {
      console.error("Notification error:", notifError.message);
    }

    return res.status(201).json(populatedMessage);
  } catch (error) {
    return res.status(500).json({ message: "Failed to send message" });
  }
});

router.get("/:exchangeId", authMiddleware, async (req, res) => {
  try {
    const messages = await Message.find({ exchangeId: req.params.exchangeId })
      .populate("senderId", "name")
      .sort({ timestamp: 1 });
    return res.json(messages);
  } catch (error) {
    return res.status(500).json({ message: "Failed to load messages" });
  }
});

module.exports = router;
