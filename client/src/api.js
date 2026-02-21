import axios from "axios";

// Dynamically build the API URL from the browser's hostname
// This way, if you access from mobile via 192.168.x.x:3000,
// API calls automatically go to 192.168.x.x:5000
const API_URL =
  process.env.REACT_APP_API_URL ||
  `http://${window.location.hostname}:5000`;

const api = axios.create({
  baseURL: API_URL
});

export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
};

export default api;

