import { useEffect, useState } from "react";
import api from "../api";
import socket from "../socket/socket";

const ChatBox = ({ exchangeId, currentUserId }) => {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadMessages = async () => {
      try {
        const response = await api.get(`/api/messages/${exchangeId}`);
        setMessages(response.data);
      } catch (err) {
        setError("Failed to load messages");
      } finally {
        setLoading(false);
      }
    };

    if (exchangeId) {
      socket.emit("join_room", exchangeId);
      loadMessages();
    }

    const handleReceive = (message) => {
      setMessages((prev) => [...prev, message]);
    };

    socket.on("receive_message", handleReceive);

    return () => {
      socket.off("receive_message", handleReceive);
    };
  }, [exchangeId]);

  const handleSend = async () => {
    if (!text.trim()) return;
    try {
      await api.post("/api/messages", { exchangeId, text });
      setText("");
    } catch (err) {
      setError("Failed to send message");
    }
  };

  if (loading) {
    return <div className="loader">Loading chat...</div>;
  }

  return (
    <div className="chat-box">
      <h3>Chat</h3>
      {error && <p className="error-text">{error}</p>}
      <div className="chat-messages">
        {messages.map((message) => (
          <div
            key={message._id}
            className={`chat-message ${
              message.senderId?._id === currentUserId ? "self" : "other"
            }`}
          >
            <span className="chat-sender">{message.senderId?.name}</span>
            <p>{message.text}</p>
          </div>
        ))}
      </div>
      <div className="chat-input">
        <input
          type="text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Type a message"
        />
        <button type="button" onClick={handleSend} className="primary-button">
          Send
        </button>
      </div>
    </div>
  );
};

export default ChatBox;
