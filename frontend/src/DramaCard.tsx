import type { Drama } from "./types";

type DramaCardProps = {
  drama: Drama;
  liked: boolean;
  onLike: () => void;
};

const GRADIENTS = [
  ["#d6589a", "#a8407a"],
  ["#9b5de5", "#5f3dc4"],
  ["#f15bb5", "#c9184a"],
  ["#4cc9f0", "#4361ee"],
  ["#f9844a", "#e5484d"],
  ["#43aa8b", "#277da1"],
];

function DramaCard({ drama, liked, onLike }: DramaCardProps) {
  const [from, to] = GRADIENTS[drama.id % GRADIENTS.length];
  const initial = drama.name.trim().charAt(0).toUpperCase();
  const meta = [drama.year, drama.network].filter(Boolean).join(" · ");

  return (
    <div className="drama-card">
      <div
        className="card-art"
        style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
      >
        <span className="card-initial">{initial}</span>
        {drama.rating !== null && (
          <span className="card-rating">★ {drama.rating}</span>
        )}
        <button
          className={liked ? "heart liked" : "heart"}
          onClick={onLike}
          aria-label={liked ? "Unlike" : "Like"}
        >
          {liked ? "♥" : "♡"}
        </button>
      </div>

      <div className="card-body">
        <h3>{drama.name}</h3>
        <p className="card-meta">{meta || "Details unknown"}</p>
        {drama.matched_genres && (
          <p className="card-genres">
            {drama.matched_genres.split(",").join(" · ")}
          </p>
        )}
      </div>
    </div>
  );
}

export default DramaCard;
