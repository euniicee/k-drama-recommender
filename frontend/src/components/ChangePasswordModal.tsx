import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL, authHeaders } from "../api";

type ChangePasswordModalProps = {
  open: boolean;
  onClose: () => void;
};

function ChangePasswordModal({ open, onClose }: ChangePasswordModalProps) {
  const navigate = useNavigate();
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  function close() {
    setOldPassword("");
    setNewPassword("");
    setConfirm("");
    setError("");
    setSuccess(false);
    onClose();
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (newPassword !== confirm) {
      setError("New passwords don't match.");
      return;
    }
    if (newPassword === oldPassword) {
      setError("Your new password must be different from the old one.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/change-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({
          old_password: oldPassword,
          new_password: newPassword,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        // An expired or invalid login, not a wrong password
        if (data.detail === "Invalid or expired token" || response.status === 403) {
          localStorage.removeItem("token");
          navigate("/login");
          return;
        }
        setError(
          typeof data.detail === "string"
            ? data.detail
            : "New password must be 8 to 20 characters.",
        );
        return;
      }

      setSuccess(true);
      setOldPassword("");
      setNewPassword("");
      setConfirm("");
    } catch {
      setError("Can't reach the server. Is the API running?");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={close}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="panel-header">
          <h2>Change password</h2>
          <button className="panel-close" onClick={close} aria-label="Close">
            ✕
          </button>
        </div>

        {success ? (
          <>
            <p className="modal-success">Your password has been updated.</p>
            <button className="auth-submit" onClick={close}>
              Done
            </button>
          </>
        ) : (
          <form onSubmit={handleSubmit}>
            {error && (
              <p className="auth-error" role="alert">
                {error}
              </p>
            )}

            <div className="field">
              <label htmlFor="old-password">Current password</label>
              <input
                id="old-password"
                type="password"
                autoComplete="current-password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="new-password">New password</label>
              <input
                id="new-password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={20}
                placeholder="8 to 20 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="confirm-password">Confirm new password</label>
              <input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={20}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? "Saving..." : "Update password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
export default ChangePasswordModal;