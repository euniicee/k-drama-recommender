import { useState, useEffect } from "react";
import type { Drama } from "../types";
import DramaCard from "../DramaCard";
import type { Genre } from "../types";
import { Link } from "react-router-dom";

function Home() {
  const [dramas, setDramas] = useState<Drama[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [likedIds, setLikedIds] = useState<number[]>(() => {
    const saved = localStorage.getItem("likedIds");
    if (saved === null) {
      return [];
    }
    return JSON.parse(saved);
  });
  const [recommendations, setRecommendations] = useState<Drama[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");

  useEffect(() => {
    if (searchTerm.trim() !== "") {
      fetch(
        `http://127.0.0.1:8000/dramas/search?q=${encodeURIComponent(searchTerm)}`,
      )
        .then((response) => response.json())
        .then((data) => setDramas(data.dramas ?? []))
        .catch((error) => console.error("Error fetching dramas:", error));
    } else if (selectedGenre == null) {
      fetch("http://127.0.0.1:8000/dramas")
        .then((response) => response.json())
        .then((data) => setDramas(data.dramas ?? []))
        .catch((error) => console.error("Error fetching dramas:", error));
    } else {
      fetch(
        `http://127.0.0.1:8000/dramas/by-genre?genre=${encodeURIComponent(selectedGenre)}`,
      )
        .then((response) => response.json())
        .then((data) => setDramas(data.dramas ?? []))
        .catch((error) => console.error("Error fetching dramas", error));
    }
  }, [selectedGenre, searchTerm]);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/genres")
      .then((response) => response.json())
      .then((data) => setGenres(data.genres ?? []))
      .catch((error) => console.error("Error fetching genres", error));
  }, []);

  useEffect(() => {
    localStorage.setItem("likedIds", JSON.stringify(likedIds));
  }, [likedIds]);

  useEffect(() => {
    const params = new URLSearchParams();

    for (const id of likedIds) {
      params.append("liked", id.toString());
    }
    fetch(`http://127.0.0.1:8000/recommendations?${params.toString()}`)
      .then((response) => response.json())
      .then((data) => setRecommendations(data.dramas ?? []))
      .catch((error) =>
        console.error("Error fetching recommendations:", error),
      );
  }, [likedIds]);

  function toggleLike(id: number) {
    if (likedIds.includes(id)) {
      setLikedIds(likedIds.filter((x) => x !== id));
    } else {
      setLikedIds([...likedIds, id]);
    }
  }
  return (
    <div className="app">
      <p>Liked: {likedIds.join(",")}</p>

      <div className="controls">
        <input
          placeholder="Search dramas..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      <button onClick={() => setSelectedGenre(null)}>All</button>
        {genres.map((genre) => (
          <button key={genre.id} onClick={() => setSelectedGenre(genre.name)}>
            {genre.name}
          </button>
        ))}
      </div>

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

      <h2>Recommendations</h2>
      
      <div className="grid">
        {recommendations.map((drama) => (
          <DramaCard
            key={drama.id}
            drama={drama}
            liked={likedIds.includes(drama.id)}
            onLike={() => toggleLike(drama.id)}
          />
        ))}
      </div>
      <Link to="/login">Logout</Link>
    </div>
  );
}
export default Home;
