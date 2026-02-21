import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import socket from "../socket/socket";
import { AuthContext } from "../context/AuthContext";
import RequestCard from "../components/RequestCard";

const Dashboard = () => {
  const { user, refreshProfile } = useContext(AuthContext);
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "physical",
    urgency: "now",
    location: ""
  });
  const [submitting, setSubmitting] = useState(false);

  const addRequest = (newRequest) => {
    setRequests((prev) => {
      if (prev.some((item) => item._id === newRequest._id)) {
        return prev;
      }
      return [newRequest, ...prev];
    });
  };

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const response = await api.get("/api/requests");
        setRequests(response.data);
      } catch (err) {
        setError("Failed to load requests");
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();

    const handleNewRequest = (payload) => {
      addRequest(payload);
    };

    socket.on("new_request", handleNewRequest);

    return () => {
      socket.off("new_request", handleNewRequest);
    };
  }, []);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const handleAccept = async (request) => {
    try {
      const response = await api.post(`/api/requests/${request._id}/accept`);
      navigate(`/exchange/${response.data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to accept request");
    }
  };

  const handleChange = (event) => {
    setFormData((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const response = await api.post("/api/requests", formData);
      addRequest(response.data);
      setFormData({
        title: "",
        description: "",
        category: "physical",
        urgency: "now",
        location: ""
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to post request");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="loader">Loading dashboard...</div>;
  }

  return (
    <div className="page-container">
      <h2>Welcome, {user?.name}</h2>
      <p className="subtitle">Current credits: {user?.credits}</p>
      {error && <p className="error-text">{error}</p>}
      <div className="dashboard-grid">
        <section>
          <h3>Open Requests Near You</h3>
          <div className="card-list">
            {requests.length === 0 && <p>No open requests yet.</p>}
            {requests.map((request) => (
              <RequestCard
                key={request._id}
                request={request}
                canAccept={request.postedBy?._id !== user?._id}
                onAccept={handleAccept}
              />
            ))}
          </div>
        </section>
        <section>
          <h3>Post a New Request</h3>
          <form onSubmit={handleSubmit} className="form-card">
            <input
              type="text"
              name="title"
              placeholder="Title"
              value={formData.title}
              onChange={handleChange}
              required
            />
            <textarea
              name="description"
              placeholder="Describe what you need"
              value={formData.description}
              onChange={handleChange}
              required
            />
            <select name="category" value={formData.category} onChange={handleChange}>
              <option value="physical">Physical</option>
              <option value="technical">Technical</option>
              <option value="educational">Educational</option>
              <option value="emotional">Emotional</option>
              <option value="other">Other</option>
            </select>
            <select name="urgency" value={formData.urgency} onChange={handleChange}>
              <option value="now">Now</option>
              <option value="today">Today</option>
              <option value="this week">This Week</option>
            </select>
            <input
              type="text"
              name="location"
              placeholder="Location"
              value={formData.location}
              onChange={handleChange}
              required
            />
            <button type="submit" className="primary-button" disabled={submitting}>
              {submitting ? "Posting..." : "Post Request"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
