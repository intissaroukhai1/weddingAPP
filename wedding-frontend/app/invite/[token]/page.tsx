"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { getInvitationByToken, respondToInvitation } from "@/lib/invitations";
import { InvitationByToken } from "@/types/invitation-by-token";

/* ════════════════════════════════════════
   STYLES
════════════════════════════════════════ */
const css = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Upright:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=EB+Garamond:ital,wght@0,400;0,500;1,400;1,500&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&display=swap');

:root {
  --cream:      #fdf8f3;
  --blush:      #f6e8e0;
  --blush-deep: #eecfc1;
  --rose:       #c8605a;
  --rose-deep:  #a8403a;
  --gold:       #c4995a;
  --gold-light: #e8d4a8;
  --sage:       #7a9e7e;
  --ink:        #1e130e;
  --ink-mid:    #4a2e28;
  --ink-light:  #8a6560;
  --white:      #ffffff;
}

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
html { scroll-behavior: smooth; }
body { background: var(--ink); overflow-x: hidden; }

/* ─── SCENE WRAPPER ─── */
.inv-page {
  min-height: 100vh;
  background: var(--ink);
  font-family: 'DM Sans', sans-serif;
  color: var(--cream);
  position: relative;
  overflow-x: hidden;
}

/* ─── STARS / NIGHT BG ─── */
.stars {
  position: fixed; inset: 0; z-index: 0; pointer-events: none;
  background: radial-gradient(ellipse 80% 80% at 50% 0%, rgba(80,30,20,0.5) 0%, transparent 60%),
              radial-gradient(ellipse 60% 40% at 20% 100%, rgba(60,20,15,0.4) 0%, transparent 55%),
              #130908;
}
.star {
  position: absolute; border-radius: 50%;
  background: rgba(255,240,220,0.7);
  animation: twinkle ease-in-out infinite;
}
@keyframes twinkle {
  0%,100% { opacity: 0.2; transform: scale(0.8); }
  50%      { opacity: 0.9; transform: scale(1.2); }
}

/* ─── SCENE (envelope section) ─── */
.scene {
  position: relative; z-index: 1;
  min-height: 100vh;
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  padding: 40px 24px;
  gap: 0;
}

/* ─── PRE-OPEN greeting ─── */
.greeting {
  text-align: center; margin-top: 36px;
  animation: fadeUp 1s 0.3s cubic-bezier(0.22,1,0.36,1) both;
  order: 2;
}
.greeting-to {
  font-size: 11px; letter-spacing: 0.28em; text-transform: uppercase;
  color: rgba(196,153,90,0.7); margin-bottom: 10px;
}
.greeting-name {
  font-family: 'Cormorant Upright', serif;
  font-size: 38px; font-weight: 400; color: var(--cream);
  letter-spacing: 0.02em; line-height: 1.1;
}

/* ─── ENVELOPE ─── */
.envelope-wrap {
  position: relative;
  cursor: pointer;
  animation: floatEnv 3s ease-in-out infinite;
  order: 1;
}
.envelope-wrap.opened { animation: none; }
@keyframes floatEnv {
  0%,100% { transform: translateY(0); }
  50%      { transform: translateY(-12px); }
}
.envelope {
  width: 320px; height: 220px;
  position: relative;
  filter: drop-shadow(0 30px 60px rgba(0,0,0,0.6));
  transition: transform 0.4s;
}
.envelope-wrap:not(.opened):hover .envelope { transform: scale(1.03); }

.env-body {
  position: absolute; inset: 0;
  background: linear-gradient(160deg, #d4b896 0%, #c49a72 40%, #b07848 100%);
  border-radius: 4px 4px 10px 10px;
  overflow: hidden;
}
.env-body::before {
  content: '';
  position: absolute; inset: 0;
  background: linear-gradient(180deg, rgba(255,255,255,0.08) 0%, transparent 40%);
}
.env-inner {
  position: absolute; left: 10px; right: 10px; bottom: 0;
  height: 160px;
  background: linear-gradient(170deg, #fdf8f0 0%, #f5ead8 100%);
  border-radius: 3px 3px 0 0;
  transform: translateY(100%);
  transition: transform 0.7s 0.15s cubic-bezier(0.22,1,0.36,1);
}
.envelope-wrap.opened .env-inner { transform: translateY(20px); }

.env-flap {
  position: absolute; top: 0; left: 0; right: 0;
  height: 120px;
  transform-origin: top center;
  transition: transform 0.7s cubic-bezier(0.22,1,0.36,1);
  z-index: 3;
}
.envelope-wrap.opened .env-flap { transform: rotateX(180deg); }
.env-flap svg { width: 100%; height: 100%; }

.env-seal {
  position: absolute; top: 50%; left: 50%;
  transform: translate(-50%, -50%);
  width: 56px; height: 56px; border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #d44040, #8a1a1a);
  display: flex; align-items: center; justify-content: center;
  font-family: 'Cormorant Upright', serif;
  font-size: 22px; color: rgba(255,220,200,0.9);
  box-shadow: 0 3px 12px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,200,180,0.2);
  z-index: 4;
  transition: transform 0.5s cubic-bezier(0.34,1.56,0.64,1), opacity 0.4s;
}
.envelope-wrap.opened .env-seal { transform: translate(-50%, -50%) scale(0) rotate(30deg); opacity: 0; }

.open-hint {
  margin-top: 24px; text-align: center;
  font-size: 12px; letter-spacing: 0.18em; text-transform: uppercase;
  color: rgba(196,153,90,0.6);
  animation: pulseHint 2s ease-in-out infinite;
  order: 3;
}
@keyframes pulseHint {
  0%,100% { opacity: 0.5; }
  50%      { opacity: 1; }
}

/* ─── CONTENT ─── */
.content {
  position: relative; z-index: 1;
  max-width: 520px; margin: 0 auto;
  display: none; flex-direction: column; align-items: center;
  gap: 0;
}
.content.visible { display: flex; }

/* ── Header ── */
.inv-header {
  width: 100%; text-align: center;
  padding: 80px 32px 64px;
  position: relative;
  animation: fadeUp 0.9s cubic-bezier(0.22,1,0.36,1) both;
}
.inv-header::before {
  content: '';
  position: absolute; top: 0; left: 50%; transform: translateX(-50%);
  width: 1px; height: 60px;
  background: linear-gradient(to bottom, transparent, rgba(196,153,90,0.5), transparent);
}
.inv-prelude {
  font-size: 10px; letter-spacing: 0.3em; text-transform: uppercase;
  color: rgba(196,153,90,0.7); margin-bottom: 24px;
}
.inv-names {
  font-family: 'Cormorant Upright', serif;
  font-size: clamp(52px, 14vw, 80px);
  font-weight: 300; color: var(--cream);
  line-height: 0.95; letter-spacing: 0.02em;
}
.inv-names em {
  font-style: italic; color: var(--gold-light);
  font-size: clamp(42px, 10vw, 60px);
}
.inv-ampersand {
  display: block;
  font-family: 'EB Garamond', serif;
  font-size: clamp(40px, 10vw, 56px);
  font-style: italic; color: var(--rose);
  margin: 4px 0;
}
.inv-title-line {
  margin-top: 20px; font-size: 11px; letter-spacing: 0.24em; text-transform: uppercase;
  color: rgba(255,240,220,0.5);
}

/* ── Ornament ── */
.orn {
  width: 100%; display: flex; align-items: center; gap: 16px;
  padding: 0 32px; opacity: 0.45;
  animation: fadeIn 1.2s 0.2s both;
}
.orn-l { flex: 1; height: 1px; background: linear-gradient(to right, transparent, var(--gold)); }
.orn-r { flex: 1; height: 1px; background: linear-gradient(to left, transparent, var(--gold)); }
.orn-d { color: var(--gold); font-size: 14px; }

/* ── Date card ── */
.date-card {
  width: 100%; padding: 56px 40px;
  text-align: center; position: relative;
  animation: fadeUp 0.9s 0.1s cubic-bezier(0.22,1,0.36,1) both;
}
.date-label { font-size: 10px; letter-spacing: 0.28em; text-transform: uppercase; color: rgba(196,153,90,0.65); margin-bottom: 20px; }
.date-display {
  font-family: 'Cormorant Upright', serif;
  font-size: clamp(48px, 12vw, 72px); font-weight: 300; color: var(--cream);
  line-height: 1; letter-spacing: 0.04em;
}
.date-display .day { font-size: clamp(72px, 18vw, 110px); font-weight: 300; display: block; color: var(--gold-light); line-height: 0.9; }
.date-display .month { display: block; font-size: clamp(22px, 5vw, 32px); letter-spacing: 0.18em; text-transform: uppercase; font-weight: 400; margin-top: 4px; }
.date-display .year { display: block; font-size: clamp(14px, 3vw, 18px); letter-spacing: 0.4em; color: rgba(255,240,220,0.45); margin-top: 8px; font-family: 'DM Sans', sans-serif; font-weight: 300; }
.date-time { margin-top: 28px; font-size: 13px; letter-spacing: 0.16em; color: rgba(255,240,220,0.55); }

/* ── Location ── */
.location-block {
  width: 100%; padding: 48px 40px;
  text-align: center;
  animation: fadeUp 0.9s 0.15s cubic-bezier(0.22,1,0.36,1) both;
}
.loc-icon { font-size: 28px; margin-bottom: 16px; opacity: 0.7; }
.loc-name {
  font-family: 'Cormorant Upright', serif;
  font-size: 28px; font-weight: 400; color: var(--cream); letter-spacing: 0.04em;
}
.loc-address { font-size: 13px; color: rgba(255,240,220,0.5); margin-top: 8px; letter-spacing: 0.04em; }
.loc-map-btn {
  display: inline-flex; align-items: center; gap: 8px;
  margin-top: 22px; padding: 12px 24px;
  border-radius: 50px; border: 1px solid rgba(196,153,90,0.4);
  background: rgba(196,153,90,0.08);
  font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase;
  color: var(--gold-light); text-decoration: none;
  transition: background 0.2s, border-color 0.2s;
}
.loc-map-btn:hover { background: rgba(196,153,90,0.18); border-color: rgba(196,153,90,0.7); }

/* ── Message ── */
.message-block {
  width: 100%; padding: 48px 40px;
  text-align: center;
  animation: fadeUp 0.9s 0.2s cubic-bezier(0.22,1,0.36,1) both;
}
.message-quote {
  font-family: 'EB Garamond', serif;
  font-size: clamp(16px, 4vw, 20px); font-style: italic;
  color: rgba(253,248,243,0.75); line-height: 1.7;
  position: relative; padding: 0 20px;
}
.message-quote::before { content: '\u201C'; font-size: 60px; color: rgba(196,153,90,0.2); position: absolute; top: -20px; left: 0; font-family: 'Cormorant Upright', serif; line-height: 1; }
.message-quote::after  { content: '\u201D'; font-size: 60px; color: rgba(196,153,90,0.2); position: absolute; bottom: -40px; right: 0; font-family: 'Cormorant Upright', serif; line-height: 1; }

/* ── RSVP ── */
.rsvp-section {
  width: 100%; padding: 64px 32px 80px;
  text-align: center;
  animation: fadeUp 0.9s 0.25s cubic-bezier(0.22,1,0.36,1) both;
}
.rsvp-label { font-size: 10px; letter-spacing: 0.3em; text-transform: uppercase; color: rgba(196,153,90,0.65); margin-bottom: 16px; }
.rsvp-question {
  font-family: 'Cormorant Upright', serif;
  font-size: clamp(24px, 6vw, 36px); font-weight: 400; color: var(--cream);
  line-height: 1.2; margin-bottom: 36px;
}
.rsvp-buttons { display: flex; gap: 16px; justify-content: center; flex-wrap: wrap; }

.rsvp-btn {
  padding: 18px 40px; border-radius: 50px; cursor: pointer;
  font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 500;
  letter-spacing: 0.12em; text-transform: uppercase;
  border: none; position: relative; overflow: hidden;
  transition: transform 0.25s, box-shadow 0.25s;
  min-width: 160px;
}
.rsvp-btn::before {
  content: ''; position: absolute; top: 0; left: -100%;
  width: 60%; height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
  transition: left 0.55s;
}
.rsvp-btn:hover::before { left: 150%; }
.rsvp-btn:hover { transform: translateY(-3px); }
.rsvp-btn:active { transform: translateY(0) scale(0.98); }

.rsvp-yes {
  background: linear-gradient(135deg, var(--rose) 0%, var(--rose-deep) 100%);
  color: #fff; box-shadow: 0 8px 28px rgba(168,64,58,0.5);
}
.rsvp-yes:hover { box-shadow: 0 14px 40px rgba(168,64,58,0.6); }
.rsvp-no {
  background: transparent;
  border: 1px solid rgba(255,240,220,0.25);
  color: rgba(255,240,220,0.7);
}
.rsvp-no:hover { background: rgba(255,240,220,0.07); border-color: rgba(255,240,220,0.5); box-shadow: none; }

.rsvp-confirmed { padding: 40px 32px; text-align: center; display: none; }
.rsvp-confirmed.visible { display: block; }
.rsvp-icon { font-size: 48px; margin-bottom: 16px; animation: popIn 0.5s cubic-bezier(0.34,1.56,0.64,1) both; }
.rsvp-conf-text { font-family: 'Cormorant Upright', serif; font-size: 28px; font-weight: 400; color: var(--cream); margin-bottom: 8px; }
.rsvp-conf-sub { font-size: 14px; color: rgba(255,240,220,0.55); }

/* ── Music button ── */
.music-btn {
  position: fixed; bottom: 28px; right: 28px; z-index: 100;
  width: 52px; height: 52px; border-radius: 50%;
  background: rgba(196,153,90,0.15);
  border: 1px solid rgba(196,153,90,0.35);
  backdrop-filter: blur(12px);
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; font-size: 20px;
  transition: background 0.2s, transform 0.2s;
  box-shadow: 0 4px 20px rgba(0,0,0,0.3);
}
.music-btn:hover { background: rgba(196,153,90,0.28); transform: scale(1.08); }
.music-btn.playing { animation: musicPulse 2s ease-in-out infinite; }
@keyframes musicPulse {
  0%,100% { box-shadow: 0 0 0 0 rgba(196,153,90,0.35), 0 4px 20px rgba(0,0,0,0.3); }
  50%      { box-shadow: 0 0 0 12px rgba(196,153,90,0), 0 4px 20px rgba(0,0,0,0.3); }
}

/* ── Floating petals ── */
.petals { position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden; }
.petal  { position: absolute; top: -30px; animation: petalFall linear infinite; }
@keyframes petalFall {
  0%   { opacity: 0; transform: translateY(0) rotate(0deg) translateX(0); }
  5%   { opacity: 0.6; }
  92%  { opacity: 0.15; }
  100% { opacity: 0; transform: translateY(105vh) rotate(480deg) translateX(30px); }
}

/* ── Animations ── */
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(28px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes fadeIn {
  from { opacity: 0; }
  to   { opacity: 1; }
}
@keyframes popIn {
  from { transform: scale(0) rotate(-10deg); opacity: 0; }
  to   { transform: scale(1) rotate(0deg); opacity: 1; }
}
@keyframes revealContent {
  from { opacity: 0; transform: translateY(40px) scale(0.97); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}
.reveal { animation: revealContent 1s cubic-bezier(0.22,1,0.36,1) both; }

/* ── Confetti canvas ── */
#confetti-canvas { position: fixed; inset: 0; z-index: 200; pointer-events: none; }

/* ── Dividers ── */
.gold-line { width: 1px; height: 60px; background: linear-gradient(to bottom, transparent, rgba(196,153,90,0.4), transparent); margin: 0 auto; }

/* ── Scroll fade in ── */
.scroll-section { opacity: 0; transform: translateY(30px); transition: opacity 0.8s cubic-bezier(0.22,1,0.36,1), transform 0.8s cubic-bezier(0.22,1,0.36,1); }
.scroll-section.in-view { opacity: 1; transform: translateY(0); }

/* ── Footer ── */
.inv-footer {
  position: relative; z-index: 1;
  text-align: center; padding: 24px;
  font-size: 10px; letter-spacing: 0.2em; text-transform: uppercase;
  color: rgba(196,153,90,0.25); font-family: 'Cormorant Upright', serif;
}

@media (max-width: 480px) {
  .envelope { width: 280px; height: 192px; }
  .rsvp-btn { min-width: 140px; padding: 16px 28px; }
}
`;

/* ════════════════════════════════════════
   COMPONENTS
════════════════════════════════════════ */

function StarField() {
  const [stars, setStars] = useState<Array<{
    id: number; top: string; left: string; size: number; dur: string; delay: string;
  }>>([]);

  useEffect(() => {
    setStars(Array.from({ length: 60 }, (_, i) => ({
      id: i,
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      size: 1 + Math.random() * 2,
      dur: `${2 + Math.random() * 4}s`,
      delay: `${-Math.random() * 4}s`,
    })));
  }, []);

  return (
    <div className="stars">
      {stars.map(s => (
        <div key={s.id} className="star" style={{
          top: s.top, left: s.left,
          width: s.size, height: s.size,
          animationDuration: s.dur, animationDelay: s.delay,
        }} />
      ))}
    </div>
  );
}

function Petals() {
  const items = Array.from({ length: 18 }, (_, i) => ({
    id: i,
    left: `${(i * 5.7 + 1) % 100}%`,
    size: 6 + (i % 5) * 2.5,
    dur: `${12 + (i % 7) * 2.8}s`,
    delay: `${-(i * 1.8)}s`,
    color:
      i % 4 === 0 ? "rgba(200,96,90,0.5)"
      : i % 4 === 1 ? "rgba(196,153,90,0.4)"
      : i % 4 === 2 ? "rgba(253,230,215,0.45)"
      : "rgba(122,158,126,0.3)",
  }));
  return (
    <div className="petals">
      {items.map(p => (
        <div key={p.id} className="petal" style={{ left: p.left, animationDuration: p.dur, animationDelay: p.delay }}>
          <svg width={p.size} height={p.size * 1.4} viewBox="0 0 20 28" fill="none">
            <path d="M10 1 C15 5,21 12,18 19 C16 25,4 25,2 19 C-1 12,5 5,10 1Z" fill={p.color} />
          </svg>
        </div>
      ))}
    </div>
  );
}

function Envelope({ opened, onClick }: { opened: boolean; onClick: () => void }) {
  return (
    <div className={`envelope-wrap${opened ? " opened" : ""}`} onClick={onClick}>
      <div className="envelope">
        <div className="env-body" />
        <div className="env-inner" />
        <div className="env-flap">
          <svg viewBox="0 0 320 120" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
            <path d="M0 0 L160 110 L320 0 Z" fill="url(#flapGrad)" />
            <defs>
              <linearGradient id="flapGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#c49a72" />
                <stop offset="100%" stopColor="#a87848" />
              </linearGradient>
            </defs>
          </svg>
        </div>
        <svg
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
          viewBox="0 0 320 220" fill="none"
        >
          <path d="M0 30 L150 130 L0 220 Z" fill="#b88050" />
          <path d="M320 30 L170 130 L320 220 Z" fill="#b88050" />
          <path d="M0 220 L160 130 L320 220 Z" fill="#c49070" />
          <path d="M8 8 L312 8 L312 212 L8 212 Z" stroke="rgba(255,220,170,0.2)" strokeWidth="1" fill="none" />
        </svg>
        <div className="env-seal">✦</div>
      </div>
    </div>
  );
}

function Ornament() {
  return (
    <div className="orn">
      <div className="orn-l" />
      <span className="orn-d">✦</span>
      <div className="orn-r" />
    </div>
  );
}

function launchConfetti(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const colors = ["#c8605a", "#c4995a", "#e8d4a8", "#7a9e7e", "#f6e8e0", "#fdf8f3"];
  const pieces = Array.from({ length: 120 }, () => ({
    x: Math.random() * canvas.width,
    y: -10 - Math.random() * 40,
    r: 3 + Math.random() * 5,
    d: 1 + Math.random() * 2,
    color: colors[Math.floor(Math.random() * colors.length)],
    angle: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.15,
    vx: (Math.random() - 0.5) * 4,
  }));
  let frame = 0;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach(p => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, 1 - frame / 140);
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r, p.r * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      p.y += p.d * 2.5;
      p.x += p.vx;
      p.angle += p.spin;
    });
    frame++;
    if (frame < 160) requestAnimationFrame(draw);
    else { ctx.clearRect(0, 0, canvas.width, canvas.height); canvas.style.display = "none"; }
  }
  canvas.style.display = "block";
  requestAnimationFrame(draw);
}

/* ════════════════════════════════════════
   MAIN PAGE
════════════════════════════════════════ */
export default function WeddingInvitationPage() {
  const params = useParams();
  const token  = params?.token as string;

  const [data, setData]             = useState<InvitationByToken | null>(null);
  const [opened, setOpened]         = useState(false);
  const [rsvpDone, setRsvpDone]     = useState(false);
  const [rsvpAnswer, setRsvpAnswer] = useState<"yes" | "no" | null>(null);
  const [loading, setLoading]       = useState(true);

  /* ── Music (ta logique) ── */
  const audioRef                    = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying]   = useState(false);

  const canvasRef  = useRef<HTMLCanvasElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  /* ── Fetch invitation ── */
  useEffect(() => {
    if (!token) return;
    getInvitationByToken(token)
      .then(d   => { setData(d); setLoading(false); })
      .catch(err => { console.error("Invitation fetch error:", err); setLoading(false); });
  }, [token]);

  /* ── Scroll observer ── */
  useEffect(() => {
    if (!opened) return;
    const observer = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("in-view"); }),
      { threshold: 0.15 }
    );
    document.querySelectorAll(".scroll-section").forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [opened]);

  /* ── Audio event listeners (ta logique) ── */
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onEnded = () => setIsPlaying(false);
    const onPause = () => setIsPlaying(false);
    const onPlay  = () => setIsPlaying(true);
    const onError = () =>
      console.warn("Audio source invalide ou format non supporté :", data?.musicUrl);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("play",  onPlay);
    audio.addEventListener("error", onError);
    return () => {
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("play",  onPlay);
      audio.removeEventListener("error", onError);
    };
  }, [data?.musicUrl]);

  /* ── handlePlayMusic (ta logique) ── */
  const handlePlayMusic = async () => {
    if (!audioRef.current || !data?.musicUrl) return;
    try {
      if (audioRef.current.src !== window.location.origin + data.musicUrl) {
        audioRef.current.src = data.musicUrl;
      }
      await audioRef.current.play();
      setIsPlaying(true);
    } catch (error) {
      console.warn("Audio play error:", error);
    }
  };

  /* ── handlePauseMusic (ta logique) ── */
  const handlePauseMusic = () => {
    if (!audioRef.current) return;
    audioRef.current.pause();
    setIsPlaying(false);
  };

  /* ── Toggle ── */
  const toggleMusic = () => {
    if (isPlaying) handlePauseMusic();
    else handlePlayMusic();
  };

  /* ── Ouvre l'enveloppe + lance la musique dans le même clic ── */
  const handleOpen = () => {
    setOpened(true);
    handlePlayMusic();
    setTimeout(() => contentRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 600);
  };

  /* ── RSVP ── */
  const handleRsvp = async (answer: "yes" | "no") => {
    setRsvpAnswer(answer);
    setRsvpDone(true);
    if (answer === "yes" && canvasRef.current) launchConfetti(canvasRef.current);
    try {
      await respondToInvitation(token, {
        status: answer === "yes" ? "Present" : "Absent",
        guestCount: data?.guestCount ?? 1,
        note: "",
      });
    } catch (err) {
      console.error("RSVP error:", err);
    }
  };

  /* ── Parse date ── */
  const parsedDate = data?.eventDate ? new Date(data.eventDate) : null;
  const dayNum   = parsedDate ? parsedDate.getDate().toString().padStart(2, "0") : "--";
  const monthStr = parsedDate ? parsedDate.toLocaleString("fr-FR", { month: "long" }) : "---";
  const yearStr  = parsedDate ? parsedDate.getFullYear().toString() : "----";

  /* ════ LOADING ════ */
  if (loading) return (
    <>
      <style>{css}</style>
      <div className="inv-page" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh" }}>
        <StarField />
        <div style={{ textAlign: "center", animation: "fadeIn 1s both" }}>
          <div style={{ fontFamily: "'Cormorant Upright', serif", fontSize: 18, color: "rgba(196,153,90,0.7)", letterSpacing: "0.2em" }}>
            ✦ Chargement ✦
          </div>
        </div>
      </div>
    </>
  );

  /* ════ NOT FOUND ════ */
  if (!data) return (
    <>
      <style>{css}</style>
      <div className="inv-page" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh" }}>
        <StarField />
        <div style={{ textAlign: "center" }}>
          <div style={{ fontFamily: "'Cormorant Upright', serif", fontSize: 28, color: "var(--cream)" }}>
            Invitation introuvable
          </div>
        </div>
      </div>
    </>
  );

  /* ════ MAIN RENDER ════ */
  return (
    <>
      <style>{css}</style>

      {/* Élément audio caché — monté une seule fois, référencé par audioRef */}
      <audio ref={audioRef} loop preload="none" style={{ display: "none" }} />

      <div className="inv-page">
        <StarField />
        <Petals />
        <canvas ref={canvasRef} id="confetti-canvas" style={{ display: "none" }} />

        {/* ─── ENVELOPE SCENE ─── */}
        <div className="scene">
          <Envelope opened={opened} onClick={!opened ? handleOpen : () => {}} />

          {!opened && (
            <div className="greeting">
              <p className="greeting-to">Une invitation pour</p>
              <p className="greeting-name">{data.guestFullName || "Cher(e) invité(e)"}</p>
            </div>
          )}

          {!opened && (
            <p className="open-hint">Cliquez pour ouvrir ✦</p>
          )}
        </div>

        {/* ─── INVITATION CONTENT ─── */}
        <div ref={contentRef} className={`content${opened ? " visible" : ""}`}>

          {/* Header */}
          <div className="inv-header scroll-section reveal">
            <p className="inv-prelude">Avec grande joie</p>
            <div className="inv-names">
              <span>{data.brideName}</span>
              <span className="inv-ampersand">&</span>
              <em>{data.groomName}</em>
            </div>
            <p className="inv-title-line">vous invitent à célébrer leur mariage</p>
          </div>

          <Ornament />
          <div className="gold-line" />
          <Ornament />

          {/* Date */}
          <div className="date-card scroll-section">
            <p className="date-label">Date de la cérémonie</p>
            <div className="date-display">
              <span className="day">{dayNum}</span>
              <span className="month">{monthStr}</span>
              <span className="year">{yearStr}</span>
            </div>
            {data.eventTime && <p className="date-time">à {data.eventTime}</p>}
          </div>

          <Ornament />

          {/* Location */}
          <div className="location-block scroll-section">
            <div className="loc-icon">📍</div>
            <p className="loc-name">{data.locationName}</p>
            {data.locationAddress && <p className="loc-address">{data.locationAddress}</p>}
            {data.googleMapsUrl && (
              <a href={data.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="loc-map-btn">
                🗺 Voir sur Google Maps
              </a>
            )}
          </div>

          <div className="gold-line" />

          {/* Message */}
          {data.message && (
            <div className="message-block scroll-section">
              <p className="message-quote">{data.message}</p>
            </div>
          )}

          <div style={{ height: 60 }} />
          <Ornament />
          <div style={{ height: 40 }} />

          {/* RSVP */}
          {!rsvpDone ? (
            <div className="rsvp-section scroll-section">
              <p className="rsvp-label">Votre présence</p>
              <p className="rsvp-question">
                Serez-vous parmi nous<br />pour ce jour si spécial ?
              </p>
              <div className="rsvp-buttons">
                <button className="rsvp-btn rsvp-yes" onClick={() => handleRsvp("yes")}>
                  💐 Oui, j&apos;y serai
                </button>
                <button className="rsvp-btn rsvp-no" onClick={() => handleRsvp("no")}>
                  Je ne pourrai pas
                </button>
              </div>
            </div>
          ) : (
            <div className="rsvp-confirmed visible scroll-section">
              {rsvpAnswer === "yes" ? (
                <>
                  <div className="rsvp-icon">🎊</div>
                  <p className="rsvp-conf-text">Quelle joie !</p>
                  <p className="rsvp-conf-sub">Nous avons hâte de vous y retrouver</p>
                </>
              ) : (
                <>
                  <div className="rsvp-icon">💌</div>
                  <p className="rsvp-conf-text">Merci de nous avoir informés</p>
                  <p className="rsvp-conf-sub">Vous serez dans nos pensées ce jour-là</p>
                </>
              )}
            </div>
          )}

          <div className="gold-line" />
          <div className="inv-footer">✦ &nbsp; {data.brideName} & {data.groomName} &nbsp; ✦</div>

        </div>

        {/* ─── MUSIC BUTTON ─── */}
        {data.musicUrl && opened && (
          <button
            className={`music-btn${isPlaying ? " playing" : ""}`}
            onClick={toggleMusic}
            title={isPlaying ? "Pause musique" : "Jouer musique"}
          >
            {isPlaying ? "🎵" : "🎶"}
          </button>
        )}

      </div>
    </>
  );
}