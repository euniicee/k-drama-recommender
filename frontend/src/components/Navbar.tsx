import { Link } from "react-router-dom";
import logo from "../assets/logos/final_logo.svg";
import type { Genre } from "../types";

type NavbarProps = {
  genres: Genre[];
  selectedGenre: string | null;
  onSelectGenre: (genre: string | null) => void;
  likedCount: number;
  onOpenLiked: () => void;
};

function Navbar({
  genres,
  selectedGenre,
  onSelectGenre,
  likedCount,
  onOpenLiked,
}: NavbarProps) {
  return (
    <header className="topbar">
      <Link to="/home" className="topbar-brand">
        <img src={logo} alt="MINE" className="topbar-logo" />
        <span>MINE</span>
      </Link>

      <select
        className="genre-select"
        aria-label="Filter by genre"
        value={selectedGenre ?? ""}
        onChange={(e) =>
          onSelectGenre(e.target.value === "" ? null : e.target.value)
        }
      >
        <option value="">All genres</option>
        {genres.map((genre) => (
          <option key={genre.id} value={genre.name}>
            {genre.name}
          </option>
        ))}
      </select>

      <div className="topbar-right">
        <button className="liked-btn" onClick={onOpenLiked}>
          ♥ Liked{" "}
          {likedCount > 0 && <span className="count">{likedCount}</span>}
        </button>

        <details className="menu">
          <summary>Account</summary>
          <div className="menu-list">
            <button disabled title="Available once accounts are built">
              Change password
            </button>
            <Link to="/">Log out</Link>
          </div>
        </details>
      </div>
    </header>
  );
}
export default Navbar;
