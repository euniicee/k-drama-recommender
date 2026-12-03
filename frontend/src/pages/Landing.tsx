import { Link } from "react-router-dom";
import logo from "../assets/logos/final_logo.svg";

function Landing() {
  return (
    <div className="landing">
      <img src={logo} alt="App Logo" className="landing-logo" />
      <h1>MINE</h1>
      <p className="tagline">Your personalized K-Drama recommendation app</p>

      <div className="landing-about">
        <p>
          Browse nearly 1,800 Korean dramas, from long-running favourites to new
          2026 releases. Search by title, or filter by genre, from romance and
          comedy to thrillers and historical epics.
        </p>
        <p>
          Like the dramas you've watched and enjoyed. The app finds other shows
          that share the same genres and ranks them by how much they have in
          common, with the best-rated ones first.
        </p>
        <p>
          Create a free account to save your likes and get recommendations that
          follow you wherever you log in.
        </p>
      </div>
      <div className="landing-buttons">
        <Link to="/signup" className="btn primary">
          Sign up
        </Link>
        <Link to="/login" className="btn">
          Log in
        </Link>
      </div>
    </div>
  );
}
export default Landing;
