import { useContext, useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import socket from "../socket/socket";
import api from "../api";

const NotificationBell = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const [exchanges, setExchanges] = useState([]);
    const dropdownRef = useRef(null);

    // Load user's active exchanges
    useEffect(() => {
        const loadExchanges = async () => {
            try {
                const response = await api.get("/api/exchanges");
                setExchanges(response.data);
            } catch (err) {
                console.error("Failed to load exchanges");
            }
        };

        if (user) {
            loadExchanges();
        }
    }, [user]);

    // Listen for real-time notifications
    useEffect(() => {
        const handleNotification = (notification) => {
            setNotifications((prev) => [notification, ...prev].slice(0, 20));
        };

        socket.on("new_notification", handleNotification);

        return () => {
            socket.off("new_notification", handleNotification);
        };
    }, []);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const unreadCount = notifications.length;

    const handleNotificationClick = (exchangeId) => {
        // Remove notifications for this exchange
        setNotifications((prev) =>
            prev.filter((n) => n.exchangeId !== exchangeId)
        );
        setShowDropdown(false);
        navigate(`/exchange/${exchangeId}`);
    };

    const handleExchangeClick = (exchangeId) => {
        setShowDropdown(false);
        navigate(`/exchange/${exchangeId}`);
    };

    const clearAll = () => {
        setNotifications([]);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "active":
                return "#2563eb";
            case "started":
                return "#f59e0b";
            case "completed":
                return "#10b981";
            default:
                return "#6b7280";
        }
    };

    const formatTime = (timestamp) => {
        if (!timestamp) return "";
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now - date;
        const diffMin = Math.floor(diffMs / 60000);

        if (diffMin < 1) return "Just now";
        if (diffMin < 60) return `${diffMin}m ago`;
        const diffHr = Math.floor(diffMin / 60);
        if (diffHr < 24) return `${diffHr}h ago`;
        return date.toLocaleDateString();
    };

    return (
        <div className="notification-wrapper" ref={dropdownRef}>
            <button
                type="button"
                className="notification-bell"
                onClick={() => setShowDropdown(!showDropdown)}
                title="Notifications & Exchanges"
            >
                <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                {unreadCount > 0 && (
                    <span className="notification-badge">
                        {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                )}
            </button>

            {showDropdown && (
                <div className="notification-dropdown">
                    <div className="notification-header">
                        <h4>Notifications</h4>
                        {notifications.length > 0 && (
                            <button
                                type="button"
                                className="notification-clear"
                                onClick={clearAll}
                            >
                                Clear all
                            </button>
                        )}
                    </div>

                    {/* Real-time notifications */}
                    {notifications.length > 0 && (
                        <div className="notification-section">
                            {notifications.map((notif, index) => (
                                <div
                                    key={`notif-${index}`}
                                    className="notification-item notification-item-new"
                                    onClick={() => handleNotificationClick(notif.exchangeId)}
                                >
                                    <div className="notification-icon-wrapper">
                                        {notif.type === "message" ? (
                                            <span className="notification-type-icon message-icon">💬</span>
                                        ) : (
                                            <span className="notification-type-icon accepted-icon">🤝</span>
                                        )}
                                    </div>
                                    <div className="notification-content">
                                        <p className="notification-text">
                                            <strong>{notif.senderName}</strong>{" "}
                                            {notif.type === "message"
                                                ? `sent: "${notif.text}"`
                                                : notif.text}
                                        </p>
                                        <span className="notification-time">
                                            {formatTime(notif.timestamp)}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Active exchanges section */}
                    <div className="notification-section">
                        <div className="notification-section-title">My Exchanges</div>
                        {exchanges.length === 0 ? (
                            <p className="notification-empty">No active exchanges yet</p>
                        ) : (
                            exchanges.map((exchange) => (
                                <div
                                    key={exchange._id}
                                    className="notification-item exchange-item"
                                    onClick={() => handleExchangeClick(exchange._id)}
                                >
                                    <div className="notification-icon-wrapper">
                                        <span
                                            className="exchange-status-dot"
                                            style={{ backgroundColor: getStatusColor(exchange.status) }}
                                        />
                                    </div>
                                    <div className="notification-content">
                                        <p className="notification-text">
                                            {exchange.requestId?.title || "Untitled Exchange"}
                                        </p>
                                        <span className="notification-meta">
                                            with{" "}
                                            {exchange.requesterId?._id === user?._id
                                                ? exchange.helperId?.name
                                                : exchange.requesterId?.name}{" "}
                                            · <span style={{ color: getStatusColor(exchange.status), fontWeight: 600 }}>
                                                {exchange.status}
                                            </span>
                                        </span>
                                    </div>
                                    <span className="exchange-arrow">→</span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationBell;
