const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const dotenv = require("dotenv");
const os = require("os");
const { Server } = require("socket.io");
const setupSocket = require("./socket/socket");

const authRoutes = require("./routes/auth");
const requestRoutes = require("./routes/requests");
const messageRoutes = require("./routes/messages");
const reviewRoutes = require("./routes/reviews");
const userRoutes = require("./routes/users");
const exchangeRoutes = require("./routes/exchanges");

dotenv.config();

// Auto-detect local IP address for mobile access
function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === "IPv4" && !iface.internal) {
        return iface.address;
      }
    }
  }
  return "localhost";
}

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: function (origin, callback) {
      // Allow requests with no origin (mobile apps, curl, etc)
      // and any origin on the local network
      callback(null, true);
    },
    methods: ["GET", "POST", "PATCH"],
    credentials: true
  }
});

setupSocket(io);
app.set("io", io);

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/users", userRoutes);
app.use("/api/exchanges", exchangeRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

const startServer = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const PORT = process.env.PORT || 5000;
    const LOCAL_IP = getLocalIP();
    server.listen(PORT, "0.0.0.0", () => {
      console.log(`\n==========================================`);
      console.log(`  Server running on port ${PORT}`);
      console.log(`  Local:   http://localhost:${PORT}`);
      console.log(`  Network: http://${LOCAL_IP}:${PORT}`);
      console.log(`==========================================`);
      console.log(`\n  >> Open on your mobile: http://${LOCAL_IP}:${PORT}`);
      console.log(`  >> Make sure your phone is on the same Wi-Fi!\n`);
    });
  } catch (error) {
    console.error("Failed to connect to MongoDB", error);
    process.exit(1);
  }
};

startServer();

