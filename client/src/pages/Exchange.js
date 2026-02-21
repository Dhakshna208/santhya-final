import { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api";
import socket from "../socket/socket";
import { AuthContext } from "../context/AuthContext";
import ChatBox from "../components/ChatBox";
import StatusStepper from "../components/StatusStepper";
import ReviewModal from "../components/ReviewModal";

const Exchange = () => {
  const { exchangeId } = useParams();
  const { user, refreshProfile } = useContext(AuthContext);
  const navigate = useNavigate();
  const [exchange, setExchange] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showReview, setShowReview] = useState(false);

  const loadExchange = async () => {
    try {
      const response = await api.get(`/api/exchanges/${exchangeId}`);
      setExchange(response.data);
    } catch (err) {
      setError("Failed to load exchange");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExchange();
  }, [exchangeId]);

  useEffect(() => {
    const handleExchangeStarted = (payload) => {
      if (payload.exchangeId === exchangeId) {
        setExchange((prev) => ({ ...prev, status: "started" }));
      }
    };

    const handleExchangeCompleted = (payload) => {
      if (payload.exchangeId === exchangeId) {
        setExchange((prev) => ({ ...prev, status: "completed" }));
        setShowReview(true);
      }
    };

    socket.on("exchange_started", handleExchangeStarted);
    socket.on("exchange_completed", handleExchangeCompleted);

    return () => {
      socket.off("exchange_started", handleExchangeStarted);
      socket.off("exchange_completed", handleExchangeCompleted);
    };
  }, [exchangeId]);

  const handleStart = async () => {
    try {
      const response = await api.patch(`/api/requests/${exchange.requestId._id}/start`);
      setExchange((prev) => ({ ...prev, status: response.data.status }));
    } catch (err) {
      setError("Failed to start exchange");
    }
  };

  const handleComplete = async () => {
    try {
      const response = await api.patch(`/api/requests/${exchange.requestId._id}/complete`);
      setExchange((prev) => ({ ...prev, status: response.data.status }));
      setShowReview(true);
      refreshProfile();
    } catch (err) {
      setError("Failed to complete exchange");
    }
  };

  const handleReviewSubmit = async ({ rating, comment }) => {
    const reviewedUserId =
      user._id === exchange.requesterId._id
        ? exchange.helperId._id
        : exchange.requesterId._id;

    await api.post("/api/reviews", {
      exchangeId: exchange._id,
      reviewedUserId,
      rating,
      comment
    });
    setShowReview(false);
    refreshProfile();
    navigate("/dashboard");
  };

  if (loading) {
    return <div className="loader">Loading exchange...</div>;
  }

  if (!exchange) {
    return <div className="page-container">{error || "Exchange not found"}</div>;
  }

  const isHelper = user?._id === exchange.helperId?._id;
  const isRequester = user?._id === exchange.requesterId?._id;

  return (
    <div className="page-container">
      <h2>Exchange Details</h2>
      {error && <p className="error-text">{error}</p>}
      <div className="card">
        <h3>{exchange.requestId.title}</h3>
        <p>{exchange.requestId.description}</p>
        <p className="card-meta">Location: {exchange.requestId.location}</p>
        <StatusStepper status={exchange.status} />
        <div className="action-row">
          {isHelper && exchange.status === "active" && (
            <button type="button" onClick={handleStart} className="primary-button">
              I'm Here
            </button>
          )}
          {isRequester && exchange.status === "started" && (
            <button type="button" onClick={handleComplete} className="primary-button">
              Mark Complete
            </button>
          )}
        </div>
      </div>
      <ChatBox exchangeId={exchange._id} currentUserId={user?._id} />
      {showReview && (
        <ReviewModal
          reviewedUser={
            user?._id === exchange.requesterId?._id
              ? exchange.helperId
              : exchange.requesterId
          }
          onSubmit={handleReviewSubmit}
          onClose={() => {
            setShowReview(false);
            navigate("/dashboard");
          }}
        />
      )}
    </div>
  );
};

export default Exchange;
