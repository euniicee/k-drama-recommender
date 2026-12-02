import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import DramaCard from "../DramaCard";
import logo from "../assets/logos/final_logo.svg";
import type { Drama } from "../types";

const MIN_PICKS = 3;

const steps = [
  {
    title: "Like what you've watched",
    text: "Tap the heart on any drama you've enjoyed.",
  },
  {
    title: "We find your matches",
    text: "MINE looks for dramas that share the genres of your picks.",
  },
  {
    title: "Discover more",
    text: "Your recommendations get better every time you like something.",
  },
];

function GetStarted() {
  const navigate = useNavigate();
  const [dramas, setDramas] = useState<Drama[]>([]);
  const [likedIds, setLikedIds] = useState<number[]>(() => {
    const saved = localStorage.getItem("likedIds");
    return saved === null ? [] : JSON.parse(saved);
  });

  useEffect(() => {
    fetch("http://127.0.0.1:8000/recommendations")
      .then((response) => response.json())
      .then((data) => setDramas(data.dramas ?? []))
      .catch((error) => console.error("Error fetching dramas:", error));
  }, []);

  useEffect(() => {
    localStorage.setItem("likedIds", JSON.stringify(likedIds));
  }, [likedIds]);

  function toggleLike(id: number) {
    if (likedIds.includes(id)) {
      setLikedIds(likedIds.filter((x) => x !== id));
    } else {
      setLikedIds([...likedIds, id]);
    }
  }

  const remaining = Math.max(0, MIN_PICKS - likedIds.length);

  return (
    <div className="get-started">
      <header className="gs-header">
        <img src={logo} alt="MINE logo" className="gs-logo" />
        <h1>Welcome to MINE</h1>
        <p className="gs-sub">
          Here's how it works. It takes less than a minute.
        </p>
      </header>

      <div className="gs-steps">
        {steps.map((step, index) => (
          <div key={step.title} className="gs-step">
            <span className="gs-step-number">{index + 1}</span>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </div>
        ))}
      </div>

      <h2>Pick {MIN_PICKS} or more you've enjoyed</h2>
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

      <div className="gs-bar">
        <span className="gs-count">
          {likedIds.length} picked
          {remaining > 0 ? ` · ${remaining} more to go` : " · you're all set!"}
        </span>
        <div className="gs-actions">
          <Link to="/home" className="gs-skip">
            Skip for now
          </Link>
          <button
            className="gs-continue"
            disabled={likedIds.length < MIN_PICKS}
            onClick={() => navigate("/home")}
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
export default GetStarted;