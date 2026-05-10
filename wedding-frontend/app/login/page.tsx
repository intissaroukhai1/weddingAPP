"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { saveToken } from "@/lib/auth";
import { LoginResponse } from "@/types/auth";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!email || !password) {
      setErrorMessage("Email and password are required.");
      return;
    }

    try {
      setIsLoading(true);

      const response = await api.post<LoginResponse>("/Auth/login", {
        email,
        password,
      });

      saveToken(response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data));

      router.push("/dashboard");
    } catch {
      setErrorMessage("Invalid email or password.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        .wedding-root {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #1a0a0f;
          position: relative;
          overflow: hidden;
          font-family: 'Cormorant Garamond', Georgia, serif;
        }

        /* ── Deep layered background ── */
        .wedding-root::before {
          content: '';
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse 80% 60% at 20% 10%, rgba(120, 30, 55, 0.55) 0%, transparent 60%),
            radial-gradient(ellipse 60% 50% at 80% 90%, rgba(90, 20, 40, 0.5) 0%, transparent 55%),
            radial-gradient(ellipse 50% 70% at 50% 50%, rgba(40, 10, 20, 0.8) 0%, transparent 80%),
            #120608;
          z-index: 0;
        }

        /* ── Grain overlay ── */
        .wedding-root::after {
          content: '';
          position: absolute;
          inset: 0;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E");
          background-size: 200px 200px;
          opacity: 0.6;
          z-index: 0;
          pointer-events: none;
        }

        /* ── Petal canvas layer ── */
        .petals-layer {
          position: absolute;
          inset: 0;
          z-index: 1;
          pointer-events: none;
          overflow: hidden;
        }

        .petal {
          position: absolute;
          top: -40px;
          opacity: 0;
          animation: fallPetal linear infinite;
        }

        @keyframes fallPetal {
          0%   { transform: translateY(0) rotate(0deg) scale(1);   opacity: 0; }
          5%   { opacity: 0.7; }
          90%  { opacity: 0.3; }
          100% { transform: translateY(110vh) rotate(540deg) scale(0.5); opacity: 0; }
        }

        /* ── Decorative corner roses (SVG) ── */
        .corner-rose {
          position: absolute;
          z-index: 1;
          pointer-events: none;
          opacity: 0.18;
        }
        .corner-rose.tl { top: -30px;  left: -30px;  transform: rotate(0deg); }
        .corner-rose.tr { top: -30px;  right: -30px; transform: rotate(90deg); }
        .corner-rose.bl { bottom: -30px; left: -30px;  transform: rotate(270deg); }
        .corner-rose.br { bottom: -30px; right: -30px; transform: rotate(180deg); }

        /* ── Card ── */
        .card-wrapper {
          position: relative;
          z-index: 2;
          width: 100%;
          max-width: 460px;
          padding: 16px;
          animation: cardReveal 1.1s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        @keyframes cardReveal {
          from { opacity: 0; transform: translateY(28px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }

        /* Shimmer border ring */
        .card-border-ring {
          position: absolute;
          inset: 0;
          border-radius: 28px;
          padding: 1px;
          background: linear-gradient(135deg,
            rgba(200, 155, 80, 0.7) 0%,
            rgba(160, 100, 50, 0.2) 30%,
            rgba(200, 155, 80, 0.6) 55%,
            rgba(120, 60, 30, 0.15) 80%,
            rgba(200, 155, 80, 0.7) 100%
          );
          background-size: 300% 300%;
          animation: shimmerBorder 5s ease infinite;
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          pointer-events: none;
        }

        @keyframes shimmerBorder {
          0%   { background-position: 0%   50%; }
          50%  { background-position: 100% 50%; }
          100% { background-position: 0%   50%; }
        }

        .card {
          position: relative;
          background: rgba(20, 6, 12, 0.82);
          backdrop-filter: blur(24px) saturate(140%);
          -webkit-backdrop-filter: blur(24px) saturate(140%);
          border-radius: 26px;
          border: 1px solid rgba(190, 140, 70, 0.2);
          padding: 52px 48px 48px;
          overflow: hidden;
        }

        /* Subtle inner light */
        .card::before {
          content: '';
          position: absolute;
          top: -60px; left: 50%;
          transform: translateX(-50%);
          width: 280px; height: 160px;
          background: radial-gradient(ellipse, rgba(180, 120, 60, 0.12) 0%, transparent 70%);
          pointer-events: none;
        }

        /* ── Monogram / ring emblem ── */
        .emblem {
          display: flex;
          flex-direction: column;
          align-items: center;
          margin-bottom: 28px;
          animation: fadeUp 0.9s 0.2s cubic-bezier(0.22,1,0.36,1) both;
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .emblem-rings {
          position: relative;
          width: 56px;
          height: 40px;
          margin-bottom: 14px;
        }

        .ring {
          position: absolute;
          width: 36px; height: 36px;
          border-radius: 50%;
          border: 2px solid;
          top: 2px;
        }
        .ring-l {
          left: 0;
          border-color: rgba(200, 155, 80, 0.85);
          box-shadow: 0 0 12px rgba(200, 155, 80, 0.2);
        }
        .ring-r {
          right: 0;
          border-color: rgba(220, 175, 100, 0.75);
          box-shadow: 0 0 12px rgba(200, 155, 80, 0.2);
        }
        /* little connector diamond */
        .ring-gem {
          position: absolute;
          bottom: 0; left: 50%;
          transform: translateX(-50%) rotate(45deg);
          width: 7px; height: 7px;
          background: #c89b50;
          box-shadow: 0 0 8px rgba(200, 155, 80, 0.6);
        }

        /* ── Ornamental divider ── */
        .ornament {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 0 auto 22px;
          width: 80%;
          opacity: 0.55;
        }
        .ornament-line {
          flex: 1;
          height: 1px;
          background: linear-gradient(to right, transparent, rgba(200,155,80,0.8));
        }
        .ornament-line.rev {
          background: linear-gradient(to left, transparent, rgba(200,155,80,0.8));
        }
        .ornament-diamond {
          width: 5px; height: 5px;
          background: #c89b50;
          transform: rotate(45deg);
          flex-shrink: 0;
        }

        /* ── Typography ── */
        .heading {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 30px;
          font-weight: 500;
          color: #f5e6c8;
          text-align: center;
          letter-spacing: 0.03em;
          line-height: 1.2;
          animation: fadeUp 0.9s 0.3s cubic-bezier(0.22,1,0.36,1) both;
        }

        .subheading {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-size: 15px;
          font-weight: 300;
          font-style: italic;
          color: rgba(210, 175, 120, 0.75);
          text-align: center;
          margin-top: 6px;
          letter-spacing: 0.06em;
          animation: fadeUp 0.9s 0.38s cubic-bezier(0.22,1,0.36,1) both;
        }

        /* ── Error ── */
        .error-box {
          background: rgba(160, 45, 50, 0.2);
          border: 1px solid rgba(200, 80, 80, 0.35);
          border-radius: 10px;
          padding: 12px 16px;
          font-size: 14px;
          color: #f4a0a0;
          letter-spacing: 0.02em;
          margin-top: 20px;
          animation: fadeUp 0.4s ease both;
        }

        /* ── Form ── */
        .form {
          margin-top: 32px;
          display: flex;
          flex-direction: column;
          gap: 28px;
          animation: fadeUp 0.9s 0.5s cubic-bezier(0.22,1,0.36,1) both;
        }

        .field {
          display: flex;
          flex-direction: column;
          gap: 0;
          position: relative;
        }

        .field-label {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: rgba(200, 155, 80, 0.7);
          margin-bottom: 8px;
        }

        .field-input {
          background: transparent;
          border: none;
          border-bottom: 1px solid rgba(180, 130, 60, 0.35);
          border-radius: 0;
          outline: none;
          padding: 10px 4px;
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-size: 17px;
          font-weight: 300;
          color: #f0e0c0;
          letter-spacing: 0.04em;
          transition: border-color 0.3s;
          width: 100%;
          caret-color: #c89b50;
        }

        .field-input::placeholder {
          color: rgba(200, 155, 80, 0.25);
          font-style: italic;
          font-size: 15px;
        }

        .field-input:focus {
          border-bottom-color: rgba(200, 155, 80, 0.8);
        }

        /* animated underline on focus */
        .field::after {
          content: '';
          position: absolute;
          bottom: 0; left: 0;
          width: 0; height: 1px;
          background: linear-gradient(to right, #c89b50, #e8c070);
          transition: width 0.4s cubic-bezier(0.22,1,0.36,1);
        }
        .field:focus-within::after {
          width: 100%;
        }

        /* ── Submit button ── */
        .submit-btn {
          margin-top: 10px;
          width: 100%;
          padding: 15px 20px;
          border: none;
          border-radius: 50px;
          background: linear-gradient(135deg, #7a3b18 0%, #c47a2a 40%, #d4952e 55%, #a05820 100%);
          background-size: 200% 200%;
          color: #fff8ec;
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-size: 16px;
          font-weight: 500;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          cursor: pointer;
          position: relative;
          overflow: hidden;
          transition: opacity 0.3s, transform 0.2s;
          animation: shimmerBorder 4s ease infinite;
          box-shadow: 0 4px 24px rgba(160, 90, 20, 0.4), inset 0 1px 0 rgba(255,240,180,0.15);
        }

        .submit-btn::before {
          content: '';
          position: absolute;
          top: 0; left: -100%;
          width: 60%; height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,245,200,0.25), transparent);
          transition: left 0.6s ease;
        }

        .submit-btn:hover::before {
          left: 150%;
        }

        .submit-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 6px 28px rgba(160, 90, 20, 0.5);
        }

        .submit-btn:active:not(:disabled) {
          transform: translateY(0px);
        }

        .submit-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        /* spinner */
        .spinner {
          display: inline-block;
          width: 14px; height: 14px;
          border: 2px solid rgba(255,245,200,0.4);
          border-top-color: #fff8ec;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
          vertical-align: middle;
          margin-right: 8px;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* ── Footer flourish ── */
        .card-footer {
          text-align: center;
          margin-top: 28px;
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-size: 11px;
          letter-spacing: 0.14em;
          color: rgba(180, 140, 80, 0.35);
          text-transform: uppercase;
          animation: fadeUp 0.9s 0.7s cubic-bezier(0.22,1,0.36,1) both;
        }

        @media (max-width: 500px) {
          .card { padding: 40px 28px 36px; }
          .heading { font-size: 26px; }
        }
      `}</style>

      <PetalLayer />

      <div className="wedding-root">
        <div className="card-wrapper">
          <div className="card-border-ring" />
          <div className="card">

            {/* Corner roses */}
            <RoseSvg className="corner-rose tl" />
            <RoseSvg className="corner-rose tr" />
            <RoseSvg className="corner-rose bl" />
            <RoseSvg className="corner-rose br" />

            {/* Emblem */}
            <div className="emblem">
              <div className="emblem-rings">
                <div className="ring ring-l" />
                <div className="ring ring-r" />
                <div className="ring-gem" />
              </div>

              <div className="ornament">
                <div className="ornament-line" />
                <div className="ornament-diamond" />
                <div className="ornament-line rev" />
              </div>

              <h1 className="heading">Admin Login</h1>
              <p className="subheading">Sign in to manage wedding invitations</p>
            </div>

            {errorMessage && (
              <div className="error-box">{errorMessage}</div>
            )}

            <form className="form" onSubmit={handleLogin}>
              <div className="field">
                <label className="field-label">Email address</label>
                <input
                  type="email"
                  className="field-input"
                  placeholder="votre@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="field">
                <label className="field-label">Password</label>
                <input
                  type="password"
                  className="field-input"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="submit-btn"
              >
                {isLoading && <span className="spinner" />}
                {isLoading ? "Signing in…" : "Enter"}
              </button>
            </form>

            <p className="card-footer">♦ &nbsp; Wedding Management Portal &nbsp; ♦</p>
          </div>
        </div>
      </div>
    </>
  );
}

/* ──────────────────────────────────────────
   Sub-components
────────────────────────────────────────── */

function PetalLayer() {
  const petals = Array.from({ length: 18 }, (_, i) => ({
    id: i,
    left: `${(i * 5.8 + 2) % 100}%`,
    size: 8 + (i % 5) * 3,
    duration: `${8 + (i % 7) * 2.5}s`,
    delay: `${-(i * 1.4)}s`,
    rotate: i % 2 === 0 ? 'scaleX(-1)' : 'scaleX(1)',
    opacity: 0.4 + (i % 4) * 0.1,
  }));

  return (
    <div className="petals-layer">
      {petals.map((p) => (
        <div
          key={p.id}
          className="petal"
          style={{
            left: p.left,
            animationDuration: p.duration,
            animationDelay: p.delay,
            transform: p.rotate,
          }}
        >
          <svg
            width={p.size}
            height={p.size * 1.4}
            viewBox="0 0 20 28"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M10 1 C14 5, 20 10, 18 18 C16 24, 4 24, 2 18 C0 10, 6 5, 10 1Z"
              fill="rgba(200,120,140,0.75)"
            />
            <path
              d="M10 5 C10 10, 10 18, 10 24"
              stroke="rgba(255,200,210,0.35)"
              strokeWidth="0.8"
            />
          </svg>
        </div>
      ))}
    </div>
  );
}

function RoseSvg({ className }: { className: string }) {
  return (
    <svg
      className={className}
      width="140"
      height="140"
      viewBox="0 0 140 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Leaves */}
      <path d="M20 120 Q40 80 70 70 Q50 100 20 120Z" fill="#4a1a25" />
      <path d="M30 130 Q60 100 80 80 Q65 115 30 130Z" fill="#3d1520" />
      <path d="M10 100 Q35 70 60 60 Q45 90 10 100Z" fill="#4a1a25" />
      {/* Stem */}
      <path d="M65 130 Q68 100 70 70" stroke="#3d1520" strokeWidth="2" fill="none" />
      {/* Rose petals */}
      <ellipse cx="70" cy="55" rx="18" ry="22" fill="#7a1e35" transform="rotate(-10 70 55)" />
      <ellipse cx="60" cy="48" rx="15" ry="20" fill="#8a2440" transform="rotate(-30 60 48)" />
      <ellipse cx="80" cy="48" rx="15" ry="20" fill="#8a2440" transform="rotate(30 80 48)" />
      <ellipse cx="70" cy="40" rx="13" ry="17" fill="#9a2e4a" transform="rotate(5 70 40)" />
      <ellipse cx="65" cy="38" rx="10" ry="14" fill="#aa3855" />
      <ellipse cx="75" cy="37" rx="10" ry="14" fill="#aa3855" />
      <ellipse cx="70" cy="32" rx="8" ry="12" fill="#c04060" />
      {/* Bud center */}
      <ellipse cx="70" cy="28" rx="5" ry="8" fill="#d05070" />
    </svg>
  );
}