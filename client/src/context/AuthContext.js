import { createContext, useCallback, useEffect, useState } from "react";
import api, { setAuthToken } from "../api";

export const AuthContext = createContext();

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
      setAuthToken(storedToken);
    }

    setLoading(false);
  }, []);

  const login = (tokenValue, userData) => {
    setToken(tokenValue);
    setUser(userData);
    setAuthToken(tokenValue);
    localStorage.setItem("token", tokenValue);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setAuthToken(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  const refreshProfile = useCallback(async () => {
    if (!token) return;
    const response = await api.get("/api/users/me");
    setUser(response.data);
    localStorage.setItem("user", JSON.stringify(response.data));
  }, [token]);

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
