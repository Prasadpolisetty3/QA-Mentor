"use client";

import { useState } from "react";
import { BrandMark, StatePanel } from "@/components/ui/primitives";

export function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="login-layout">
      <section className="login-story" aria-labelledby="login-headline">
        <BrandMark />
        <h1 id="login-headline">Build Job-Ready QA Engineering Skills.</h1>
        <p>
          Follow a structured learning programme that combines clear teaching,
          realistic practice and competency-based assessment.
        </p>
        <ul className="login-benefits">
          <li>Learn QA concepts with step-by-step explanations and workplace examples.</li>
          <li>Practise test design, Python, browser automation, APIs and SQL.</li>
          <li>Use a 12-question Day 1 assessment with a clear 100% passing standard.</li>
          <li>Get lesson-specific mentor support when the approved service is available.</li>
        </ul>
      </section>
      <section className="login-panel" aria-labelledby="signin-heading">
        <h2 id="signin-heading">Sign in</h2>
        <p>Access requires the approved learner authentication service.</p>
        <StatePanel title="Secure sign-in is not connected" tone="warning">
          Authentication has not been implemented in FastAPI. This form does not send or store credentials.
          Public registration remains disabled.
        </StatePanel>
        <form className="form-stack login-form" onSubmit={(event) => event.preventDefault()}>
          <div className="form-field">
            <label htmlFor="email">Email address</label>
            <input id="email" name="email" type="email" autoComplete="username" placeholder="name@example.com" disabled aria-describedby="login-status" />
          </div>
          <div className="form-field">
            <label htmlFor="password">Password</label>
            <div className="field-action">
              <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" disabled aria-describedby="login-status" />
              <button className="password-toggle" type="button" onClick={() => setShowPassword((value) => !value)} aria-pressed={showPassword} disabled>
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>
          <button className="button" type="submit" disabled aria-describedby="login-status">Sign in unavailable</button>
          <p id="login-status" className="form-help">The sign-in controls are a non-operational preview until backend authentication is approved and implemented.</p>
        </form>
        <p className="registration-note">Registration is not available.</p>
      </section>
    </div>
  );
}
