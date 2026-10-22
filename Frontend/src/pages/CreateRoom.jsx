import api from "../services/api";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";

function CreateRoom() {
  const { createRoom } = useApp();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    const trimmedName = name.trim();
    const trimmedDescription = description.trim();

    if (!trimmedName) {
      setError("Room name is required.");
      return;
    }

    try {
      setError("");
      setLoading(true);

      const response = await api.post("/rooms", {
        name: trimmedName,
        description: trimmedDescription,
      });

      const room = response.data.data.room;

      navigate(`/rooms/${room._id}`);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to create room. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-container">
      <div className="page-heading">
        <p className="eyebrow">ROOM MANAGEMENT</p>
        <h1>Create a room</h1>
        <p className="muted">
          Start a group to manage shared expenses with friends.
        </p>
      </div>

      <form className="room-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="roomName">Room name *</label>
          <input
            id="roomName"
            type="text"
            placeholder="e.g. Goa Trip"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setError("");
            }}
            maxLength={60}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="roomDescription">Description</label>
          <textarea
            id="roomDescription"
            placeholder="What is this room for?"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={4}
            maxLength={250}
          />
        </div>

        {error && <p className="form-error">{error}</p>}

        <div className="form-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={() => navigate("/dashboard")}
          >
            Cancel
          </button>

      <button type="submit"
      className="primary-button"
      disabled={loading}>
        {loading ? "Creating..." : "Create room"}
    </button>
        </div>
      </form>
    </div>
  );
}

export default CreateRoom;