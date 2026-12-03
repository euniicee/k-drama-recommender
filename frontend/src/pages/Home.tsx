import { useState, useEffect } from "react";
import type { Drama } from "../types";
import DramaCard from "../DramaCard";
import type { Genre } from "../types";
import Navbar from "../components/Navbar";
import LikedPanel from "../components/LikedPanel";
import { useLikes } from "../useLikes";
import { API_URL } from "../api";

function Home() {
  const [dramas, setDramas] = useState<Drama[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [recommendations, setRecommendations] = useState<Drama[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [showLiked, setShowLiked] = useState<boolean>(false);
  const [likedDramas, setLikedDramas] = useState<Drama[]>([]);
  const { likedIds, toggleLike } = useLikes();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    let url = `${API_URL}/dramas`;
    if (searchTerm.trim() !== "") {
      url = `${API_URL}/dramas/search?q=${encodeURIComponent(searchTerm)}`;
    } else if (selectedGenre !== null) {
      url = `${API_URL}/dramas/by-genre?genre=${encodeURIComponent(selectedGenre)}`;
    }

    setLoading(true);
    setError("");

    fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error("Request failed");
        return response.json();
      })
      .then((data) => {
        if (!cancelled) setDramas(data.dramas ?? []);
      })
      .catch(() => {
        if (!cancelled) {
          setError("Couldn't load dramas. Check that the API is running.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedGenre, searchTerm, reloadKey]);

  useEffect(() => {
  fetch(`${API_URL}/genres`)
    .then((response) => response.json())
    .then((data) => setGenres(data.genres ?? []))
    .catch((error) => console.error("Error fetching genres", error));
}, []);

  useEffect(() => {
    const params = new URLSearchParams();

    for (const id of likedIds) {
      params.append("liked", id.toString());
    }
    fetch(`${API_URL}/recommendations?${params.toString()}`)
      .then((response) => response.json())
      .then((data) => setRecommendations(data.dramas ?? []))
      .catch((error) =>
        console.error("Error fetching recommendations:", error),
      );
  }, [likedIds]);

  useEffect(() => {
    const params = new URLSearchParams();
    for (const id of likedIds) {
      params.append("ids", id.toString());
    }
    fetch(`${API_URL}/dramas/by-ids?${params.toString()}`)
      .then((response) => response.json())
      .then((data) => setLikedDramas(data.dramas ?? []))
      .catch((error) =>
        console.error("Error fetching recommendations:", error),
      );
  }, [likedIds]);

  return (
    <div className="app">
      <Navbar
        genres={genres}
        selectedGenre={selectedGenre}
        onSelectGenre={setSelectedGenre}
        likedCount={likedIds.length}
        onOpenLiked={() => setShowLiked(true)}
      />
      <LikedPanel
        open={showLiked}
        dramas={likedDramas}
        onClose={() => setShowLiked(false)}
        onToggleLike={toggleLike}
      />
      <div className="controls">
        <input
          className="search"
          placeholder="Search dramas..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <h2>{likedIds.length > 0 ? "Recommended for you" : "Top rated"}</h2>
      <div className="grid row">
        {recommendations.map((drama) => (
          <DramaCard
            key={drama.id}
            drama={drama}
            liked={likedIds.includes(drama.id)}
            onLike={() => toggleLike(drama.id)}
          />
        ))}
      </div>
      <h2>Browse</h2>
      {error ? (
        <div className="status status-error">
          <p>{error}</p>
          <button className="chip" onClick={() => setReloadKey((k) => k + 1)}>
            Try again
          </button>
        </div>
      ) : loading ? (
        <div className="grid">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="skeleton-card" />
          ))}
        </div>
      ) : dramas.length === 0 ? (
        <p className="status">
          No dramas found. Try a different search or genre.
        </p>
      ) : (
        <div className="grid">
          {dramas.map((drama) => (
            <DramaCard
              key={drama.id}
              drama={drama}
              liked={likedIds.includes(drama.id)}
              onLike={() => toggleLike(drama.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
export default Home;
