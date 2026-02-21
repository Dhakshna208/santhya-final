const steps = ["active", "started", "completed"];

const StatusStepper = ({ status }) => {
  return (
    <div className="status-stepper">
      {steps.map((step) => (
        <div
          key={step}
          className={`status-step ${status === step ? "current" : ""} ${
            steps.indexOf(step) <= steps.indexOf(status) ? "complete" : ""
          }`}
        >
          {step.charAt(0).toUpperCase() + step.slice(1)}
        </div>
      ))}
    </div>
  );
};

export default StatusStepper;
