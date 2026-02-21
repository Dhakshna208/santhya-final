const RequestCard = ({ request, onAccept, canAccept }) => {
  return (
    <div className="card">
      <h3>{request.title}</h3>
      <p>{request.description}</p>
      <div className="badge-row">
        <span className="badge">{request.category}</span>
        <span className="badge badge-urgency">{request.urgency}</span>
      </div>
      <p className="card-meta">
        Posted by {request.postedBy?.name} · Rating {request.postedBy?.rating || 0}
      </p>
      {canAccept && (
        <button type="button" onClick={() => onAccept(request)} className="primary-button">
          I Can Help
        </button>
      )}
    </div>
  );
};

export default RequestCard;
