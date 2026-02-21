import { useContext, useEffect, useState } from "react";
import api from "../api";
import { AuthContext } from "../context/AuthContext";

const Profile = () => {
  const { user } = useContext(AuthContext);
  const [requests, setRequests] = useState([]);
  const [exchanges, setExchanges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProfileData = async () => {
      try {
        const [requestsRes, exchangesRes] = await Promise.all([
          api.get("/api/users/me/requests"),
          api.get("/api/users/me/exchanges")
        ]);
        setRequests(requestsRes.data);
        setExchanges(exchangesRes.data);
      } catch (err) {
        setError("Failed to load profile data");
      } finally {
        setLoading(false);
      }
    };

    loadProfileData();
  }, []);

  if (loading) {
    return <div className="loader">Loading profile...</div>;
  }

  return (
    <div className="page-container">
      <h2>Your Profile</h2>
      {error && <p className="error-text">{error}</p>}
      <div className="card">
        <h3>{user?.name}</h3>
        <p>Location: {user?.location}</p>
        <p>Skills: {user?.skills?.join(", ")}</p>
        <p>Credits: {user?.credits}</p>
        <p>Rating: {user?.rating}</p>
      </div>
      <div className="dashboard-grid">
        <section>
          <h3>Your Requests</h3>
          <div className="card-list">
            {requests.length === 0 && <p>No requests posted yet.</p>}
            {requests.map((request) => (
              <div key={request._id} className="card">
                <h4>{request.title}</h4>
                <p>Status: {request.status}</p>
                {request.acceptedBy && <p>Helper: {request.acceptedBy.name}</p>}
              </div>
            ))}
          </div>
        </section>
        <section>
          <h3>Your Exchanges</h3>
          <div className="card-list">
            {exchanges.length === 0 && <p>No exchanges yet.</p>}
            {exchanges.map((exchange) => (
              <div key={exchange._id} className="card">
                <h4>{exchange.requestId?.title}</h4>
                <p>Status: {exchange.status}</p>
                <p>
                  Helper: {exchange.helperId?.name} | Requester: {exchange.requesterId?.name}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Profile;
