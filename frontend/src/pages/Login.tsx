import { Link } from "react-router-dom";
import type { FormEvent } from "react";
import logo from '../assets/logos/final_logo.svg'

function Login() {
  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // TODO: call POST /login once the backend route exists
  }
  return (
  <div className="auth">
      <div className="auth-card">
        <Link to="/">
          <img src={logo} alt="MINE logo" className="auth-logo" />
        </Link>
        <h1>Welcome back</h1>
        <p className="auth-sub">Log in to see your likes and recommendations.</p>

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" autoComplete="email" placeholder="you@example.com" required />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" type="password" autoComplete="current-password" required />
          </div>
          <button type="submit" className="auth-submit">Log in</button>
        </form>

        <p className="auth-switch">
          New here? <Link to="/signup">Create an account</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;