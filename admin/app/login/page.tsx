export const metadata = {
  title: "Admin sign-in",
};

export default function LoginPage() {
  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="login-title">
        <a className="login-brand" href="/" aria-label="QA Mentor AI Admin home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <path d="M7 21.5 15.7 6l9.2 15.5H7Z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
              <path d="m12.2 21.5 4.2-7.4 4.3 7.4" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
              <circle cx="24.8" cy="7.2" r="2.4" fill="currentColor" />
            </svg>
          </span>
          <span className="brand-copy">
            <strong>QA Mentor AI</strong>
            <span>Admin workspace</span>
          </span>
        </a>

        <div className="login-heading">
          <h1 id="login-title">Administrator sign-in</h1>
          <p>Access is reserved for an authenticated administrator.</p>
        </div>

        <div className="login-pending" id="login-pending" role="status">
          Authentication is pending backend integration. This preview does not verify credentials. Do not enter a real password.
        </div>

        <form className="login-form">
          <fieldset disabled aria-describedby="login-pending">
            <div className="field">
              <label htmlFor="admin-email">Email address</label>
              <input id="admin-email" name="email" type="email" autoComplete="username" placeholder="name@example.com" />
            </div>
            <div className="field">
              <label htmlFor="admin-password">Password</label>
              <input id="admin-password" name="password" type="password" autoComplete="current-password" placeholder="Enter your password" />
            </div>
            <button className="primary-button" type="submit">Sign in</button>
          </fieldset>
        </form>

        <a className="return-link" href="/">Return to overview</a>
        <p className="login-footnote">Public registration is not available.</p>
      </section>
    </main>
  );
}