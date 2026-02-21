import { useState } from "react";
import StarRating from "./StarRating";

const ReviewModal = ({ onSubmit, onClose, reviewedUser }) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (rating === 0) {
      setError("Please select a rating");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await onSubmit({ rating, comment });
    } catch (err) {
      setError("Failed to submit review");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <h3>Review {reviewedUser?.name}</h3>
        {error && <p className="error-text">{error}</p>}
        <StarRating value={rating} onChange={setRating} />
        <textarea
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          placeholder="Share your experience"
        />
        <div className="modal-actions">
          <button type="button" onClick={onClose} className="secondary-button">
            Skip
          </button>
          <button type="button" onClick={handleSubmit} className="primary-button">
            {loading ? "Submitting..." : "Submit Review"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReviewModal;
