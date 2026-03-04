import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import "./preview.css";

import { LoginForm } from "../src/components/LoginForm";
import { SignupForm } from "../src/components/SignupForm";
import { PasswordResetForm } from "../src/components/PasswordResetForm";
import { OAuthCallback } from "../src/components/OAuthCallback";
import { AuthProvider } from "../src/provider";

type View = "login" | "signup" | "reset-request" | "reset-confirm" | "callback";

const HCAPTCHA_TEST_SITE_KEY = "10000000-ffff-ffff-ffff-000000000001";

function PreviewApp() {
  const [view, setView] = useState<View>("login");
  const [captchaEnabled, setCaptchaEnabled] = useState(false);

  const navItems: { id: View; label: string }[] = [
    { id: "login", label: "Login" },
    { id: "signup", label: "Sign Up" },
    { id: "reset-request", label: "Reset Password" },
    { id: "reset-confirm", label: "Set New Password" },
    { id: "callback", label: "OAuth Callback" },
  ];

  return (
    <AuthProvider>
      <div className="preview-layout">
        <header className="preview-header">
          <h1 className="preview-logo">@musekit/auth</h1>
          <p className="preview-subtitle">Component Preview</p>
        </header>

        <nav className="preview-nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`preview-nav-btn ${view === item.id ? "active" : ""}`}
              onClick={() => setView(item.id)}
            >
              {item.label}
            </button>
          ))}
          <button
            className={`preview-nav-btn ${captchaEnabled ? "active" : ""}`}
            onClick={() => setCaptchaEnabled(!captchaEnabled)}
          >
            {captchaEnabled ? "CAPTCHA: ON" : "CAPTCHA: OFF"}
          </button>
        </nav>

        <main className="preview-main">
          {view === "login" && (
            <LoginForm
              captchaEnabled={captchaEnabled}
              captchaProvider="hcaptcha"
              captchaSiteKey={HCAPTCHA_TEST_SITE_KEY}
            />
          )}
          {view === "signup" && (
            <SignupForm
              captchaEnabled={captchaEnabled}
              captchaProvider="hcaptcha"
              captchaSiteKey={HCAPTCHA_TEST_SITE_KEY}
            />
          )}
          {view === "reset-request" && <PasswordResetForm mode="request" />}
          {view === "reset-confirm" && <PasswordResetForm mode="confirm" />}
          {view === "callback" && <OAuthCallback />}
        </main>

        <footer className="preview-footer">
          <p>MuseKit Auth Module — Supabase-powered authentication</p>
        </footer>
      </div>
    </AuthProvider>
  );
}

const root = createRoot(document.getElementById("root")!);
root.render(
  <React.StrictMode>
    <PreviewApp />
  </React.StrictMode>
);
