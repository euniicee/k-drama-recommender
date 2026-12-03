import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL, authHeaders } from "./api";
import type { Drama } from "./types";

export function useLikes() {
  const navigate = useNavigate();
  const [likedIds, setLikedIds] = useState<number[]>([]);

  // Load this account's likes from the database
  useEffect(() => {
    fetch(`${API_URL}/me/likes`, { headers: authHeaders() })
      .then((response) => {
        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem("token");
          navigate("/login");
          return null;
        }
        return response.json();
      })
      .then((data) => {
        if (data) {
          setLikedIds((data.liked_dramas ?? []).map((d: Drama) => d.id));
        }
      })
      .catch((error) => console.error("Error fetching likes:", error));
  }, [navigate]);

  // Like or unlike, saved to the database
  async function toggleLike(id: number) {
    const wasLiked = likedIds.includes(id);

    // Update the screen straight away
    setLikedIds(wasLiked ? likedIds.filter((x) => x !== id) : [...likedIds, id]);

    try {
      const response = await fetch(`${API_URL}/likes/${id}`, {
        method: wasLiked ? "DELETE" : "POST",
        headers: authHeaders(),
      });

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }
      if (!response.ok) {
        throw new Error("Request failed");
      }
    } catch (error) {
      console.error("Error saving like:", error);
      // Undo the change if the server didn't save it
      setLikedIds((current) =>
        wasLiked ? [...current, id] : current.filter((x) => x !== id),
      );
    }
  }

  return { likedIds, toggleLike };
}