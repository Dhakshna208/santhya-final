import { io } from "socket.io-client";

// Dynamically build the socket URL from the browser's hostname
const SOCKET_URL =
  process.env.REACT_APP_SOCKET_URL ||
  `http://${window.location.hostname}:5000`;

const socket = io(SOCKET_URL, {
  autoConnect: true
});

// Helper to register user for personal notifications
export const registerUserSocket = (userId) => {
  if (userId) {
    socket.emit("register_user", userId);
  }
};

export default socket;
