
import { Link } from "react-router-dom";
import type { FormEvent } from "react";
import logo from '../assets/logos/final_logo.svg'
import { useNavigate } from "react-router-dom";


function Signup() {
  const navigate = useNavigate();
  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    navigate("/get-started");
  }
  return (
    <div className="auth">
      <div className="auth-card">
        <Link to="/">
          <img src={logo} alt="MINE logo" className="auth-logo" />
        </Link>
        <h1>Create your account</h1>
        <p className="auth-sub">Save your likes and get recommendations that follow you.</p>

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" autoComplete="email" placeholder="you@example.com" required />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" type="password" autoComplete="new-password" minLength={8} maxLength={20} placeholder="8 to 20 characters" required />
          </div>
          <div className="field">
            <label htmlFor="confirm">Confirm password</label>
            <input id="confirm" type="password" autoComplete="new-password" minLength={8} maxLength={20} required />
          </div>
          <button type="submit" className="auth-submit">Sign up</button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
}
export default Signup;