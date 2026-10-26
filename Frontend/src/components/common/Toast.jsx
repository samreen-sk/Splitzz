import { useEffect } from "react";

function Toast({ type = "error", message, onClose }) {
  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
      onClose();
    }, 4000);

    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  const isSuccess = type === "success";

  return (
    <div
      className={`toast toast-${type}`}
      role={isSuccess ? "status" : "alert"}
    >
      <span className="toast-icon">
        {isSuccess ? "✓" : "!"}
      </span>

      <div className="toast-content">
        <strong>
          {isSuccess ? "Success" : "Action required"}
        </strong>
        <p>{message}</p>
      </div>

      <button
        type="button"
        className="toast-close"
        onClick={onClose}
        aria-label="Close notification"
      >
        ×
      </button>
    </div>
  );
}

export default Toast;
