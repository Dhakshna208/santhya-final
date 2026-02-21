const Exchange = require("../models/Exchange");

const setupSocket = (io) => {
  io.on("connection", (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // User joins their personal notification room
    socket.on("register_user", (userId) => {
      if (userId) {
        socket.join(`user_${userId}`);
        console.log(`User ${userId} registered for notifications`);
      }
    });

    socket.on("join_room", (exchangeId) => {
      if (exchangeId) {
        socket.join(exchangeId);
      }
    });

    socket.on("send_message", async (payload) => {
      if (payload?.exchangeId) {
        // Emit to the exchange room (for users already in the chat)
        io.to(payload.exchangeId).emit("receive_message", payload);

        // Also send a notification to the other user
        try {
          const exchange = await Exchange.findById(payload.exchangeId)
            .populate("requestId", "title");
          if (exchange) {
            const recipientId =
              exchange.requesterId.toString() === payload.senderId?._id?.toString() ||
                exchange.requesterId.toString() === payload.senderId?.toString()
                ? exchange.helperId.toString()
                : exchange.requesterId.toString();

            io.to(`user_${recipientId}`).emit("new_notification", {
              type: "message",
              exchangeId: payload.exchangeId,
              senderName: payload.senderId?.name || "Someone",
              text: payload.text,
              requestTitle: exchange.requestId?.title || "an exchange",
              timestamp: new Date().toISOString()
            });
          }
        } catch (err) {
          console.error("Failed to send notification:", err.message);
        }
      }
    });

    socket.on("new_request", (payload) => {
      io.emit("new_request", payload);
    });

    socket.on("helper_accepted", async (payload) => {
      io.emit("request_accepted", payload);

      // Notify the requester that someone accepted their request
      if (payload?.requesterId) {
        io.to(`user_${payload.requesterId}`).emit("new_notification", {
          type: "accepted",
          exchangeId: payload.exchangeId,
          senderName: payload.helperName || "Someone",
          text: "accepted your help request",
          requestTitle: payload.requestTitle || "your request",
          timestamp: new Date().toISOString()
        });
      }
    });

    socket.on("exchange_status_update", (payload) => {
      io.emit(payload?.event || "exchange_update", payload);
    });

    socket.on("disconnect", () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });
};

module.exports = setupSocket;
