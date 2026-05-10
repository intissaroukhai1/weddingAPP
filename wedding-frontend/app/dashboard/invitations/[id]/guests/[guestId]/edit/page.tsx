"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getGuestsByInvitation, updateGuest } from "@/lib/invitations";

const css = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Upright:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,300&display=swap');

:root {
  --blush: #f9ede8; --blush-mid: #f4d8d0;
  --rose: #d4726a; --rose-deep: #b85a52;
  --sage: #8aac8e; --sage-light: #e4f0e5;
  --gold: #c9a96e; --gold-light: #f0ddb8;
  --cream: #fdf8f3; --white: #ffffff;
  --ink: #2c1f1a; --ink-mid: #5c3d35; --ink-light: #9c7a72;
  --shadow: rgba(180,100,90,0.1); --shadow-lg: rgba(180,100,90,0.16);
  --blue: #5578cc;
}

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

.eg-root {
  min-height: 100vh;
  background: var(--cream);
  font-family: 'DM Sans', sans-serif;
  color: var(--ink);
  position: relative; overflow-x: hidden;
}

.eg-bg {
  position: fixed; inset: 0; z-index: 0; pointer-events: none;
  background:
    radial-gradient(ellipse 65% 55% at 0% 0%,   rgba(249,220,215,0.5) 0%, transparent 60%),
    radial-gradient(ellipse 55% 45% at 100% 0%,  rgba(200,222,202,0.35) 0%, transparent 60%),
    radial-gradient(ellipse 45% 35% at 50% 100%, rgba(240,220,180,0.25) 0%, transparent 65%),
    var(--cream);
}

/* Floating petal animation */
.petals { position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden; }
.petal  { position: absolute; top: -20px; animation: petalFall linear infinite; }
@keyframes petalFall {
  0%   { opacity: 0; transform: translateY(0) rotate(0deg); }
  5%   { opacity: 0.6; }
  95%  { opacity: 0.15; }
  100% { opacity: 0; transform: translateY(100vh) rotate(360deg); }
}

.eg-inner {
  position: relative; z-index: 1;
  max-width: 860px; margin: 0 auto;
  padding: 48px 28px 80px;
}

@keyframes fadeUp {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
}
.fu1 { animation: fadeUp 0.7s 0.05s cubic-bezier(0.22,1,0.36,1) both; }
.fu2 { animation: fadeUp 0.7s 0.18s cubic-bezier(0.22,1,0.36,1) both; }

.card {
  background: rgba(255,255,255,0.92);
  border: 1px solid rgba(212,114,106,0.14);
  border-radius: 32px;
  backdrop-filter: blur(16px);
  box-shadow: 0 12px 50px var(--shadow);
}

/* ── Page header ── */
.pg-header {
  display: flex; flex-wrap: wrap; gap: 20px;
  align-items: center; justify-content: space-between;
  margin-bottom: 32px;
}
.pg-badge {
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 10px; font-weight: 500; letter-spacing: 0.2em; text-transform: uppercase;
  color: var(--blue);
  background: rgba(85,120,204,0.08); border: 1px solid rgba(85,120,204,0.22);
  border-radius: 50px; padding: 5px 12px; margin-bottom: 10px;
}
.pg-title {
  font-family: 'Cormorant Upright', Georgia, serif;
  font-size: 44px; font-weight: 500; color: var(--ink); line-height: 1.05;
}
.pg-sub { font-size: 13px; color: var(--ink-light); margin-top: 5px; }

/* ── Alerts ── */
.alert { border-radius: 16px; padding: 14px 18px; font-size: 13px; display: flex; align-items: center; gap: 10px; margin-bottom: 20px; }
.alert-err  { background: rgba(212,114,106,0.08); border: 1px solid rgba(212,114,106,0.28); color: var(--rose-deep); }
.alert-succ { background: var(--sage-light); border: 1px solid rgba(138,172,142,0.38); color: #3a7a50; }

/* ── Form ── */
.form-inner { padding: 44px 48px; }
@media (max-width: 640px) { .form-inner { padding: 28px 24px; } }

/* Decorative header inside card */
.form-hero {
  text-align: center; padding-bottom: 32px; margin-bottom: 32px;
  border-bottom: 1px solid rgba(212,114,106,0.12);
}
.guest-initial-circle {
  width: 80px; height: 80px; border-radius: 50%;
  background: linear-gradient(135deg, var(--blush-mid), var(--gold-light));
  display: flex; align-items: center; justify-content: center;
  margin: 0 auto 14px;
  font-family: 'Cormorant Upright', serif; font-size: 36px; font-weight: 500; color: var(--ink-mid);
  box-shadow: 0 8px 28px var(--shadow);
  border: 3px solid rgba(255,255,255,0.8);
}
.form-hero-name {
  font-family: 'Cormorant Upright', serif; font-size: 26px; font-weight: 500; color: var(--ink);
}
.form-hero-sub { font-size: 13px; color: var(--ink-light); margin-top: 4px; font-style: italic; }

.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
@media (max-width: 580px) { .form-grid { grid-template-columns: 1fr; } }
.form-full { grid-column: 1 / -1; }

.field-label {
  display: block; font-size: 11px; font-weight: 500;
  color: var(--ink-mid); letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 8px;
}
.field-input, .field-textarea {
  width: 100%;
  background: rgba(253,248,243,0.7);
  border: 1.5px solid rgba(212,114,106,0.16);
  border-radius: 16px; padding: 14px 18px;
  font-size: 14px; color: var(--ink); outline: none;
  transition: border-color 0.2s, box-shadow 0.2s, background 0.2s;
  font-family: 'DM Sans', sans-serif;
}
.field-input:focus, .field-textarea:focus {
  border-color: var(--blue);
  box-shadow: 0 0 0 4px rgba(85,120,204,0.1);
  background: var(--white);
}
.field-input::placeholder, .field-textarea::placeholder { color: var(--ink-light); }

/* ── Action buttons ── */
.form-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 28px; }

.btn-save {
  font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 500;
  padding: 14px 32px; border-radius: 50px; border: none; cursor: pointer;
  background: linear-gradient(135deg, var(--blue), #3a5bb0);
  color: #fff; box-shadow: 0 6px 22px rgba(85,120,204,0.35);
  transition: transform 0.2s, box-shadow 0.2s; display: inline-flex; align-items: center; gap: 8px;
}
.btn-save:hover { transform: translateY(-2px); box-shadow: 0 10px 30px rgba(85,120,204,0.42); }
.btn-save:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }

.btn-cancel {
  font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 500;
  padding: 13px 26px; border-radius: 50px; cursor: pointer;
  background: rgba(255,255,255,0.85); border: 1.5px solid rgba(212,114,106,0.25);
  color: var(--ink-mid); transition: background 0.2s, transform 0.2s;
  display: inline-flex; align-items: center; gap: 8px;
}
.btn-cancel:hover { background: var(--blush); transform: translateY(-1px); }

.btn-back {
  font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 500;
  padding: 11px 20px; border-radius: 50px; cursor: pointer;
  background: rgba(255,255,255,0.85); border: 1px solid rgba(212,114,106,0.22);
  color: var(--ink-mid); transition: background 0.2s, transform 0.2s;
  display: inline-flex; align-items: center; gap: 7px;
}
.btn-back:hover { background: var(--blush); transform: translateY(-1px); }

/* ── Loading state ── */
.loading-wrap {
  display: flex; align-items: center; justify-content: center;
  min-height: 60vh; flex-direction: column; gap: 16px;
}
.loading-text {
  font-family: 'Cormorant Upright', serif; font-size: 22px; color: var(--ink-light); font-style: italic;
}

@keyframes spin { to { transform: rotate(360deg); } }
.spinner { width: 14px; height: 14px; border: 2px solid rgba(212,114,106,0.2); border-top-color: var(--rose); border-radius: 50%; animation: spin 0.7s linear infinite; }
.spinner-lg { width: 36px; height: 36px; border-width: 3px; }

/* ── Success animation ── */
@keyframes checkPop { 0%{transform:scale(0)} 70%{transform:scale(1.15)} 100%{transform:scale(1)} }
.success-icon { animation: checkPop 0.4s 0.1s cubic-bezier(0.34,1.56,0.64,1) both; font-size: 18px; }
`;

function Petals() {
  const data = Array.from({ length: 10 }, (_, i) => ({
    id: i, left: `${(i * 10.3 + 3) % 100}%`,
    size: 7 + (i % 4) * 2.5,
    dur: `${11 + (i % 5) * 2.8}s`, delay: `${-(i * 2.4)}s`,
    color: i % 2 === 0 ? "rgba(212,114,106,0.4)" : "rgba(200,222,202,0.45)",
  }));
  return (
    <div className="petals">
      {data.map(p => (
        <div key={p.id} className="petal" style={{ left: p.left, animationDuration: p.dur, animationDelay: p.delay }}>
          <svg width={p.size} height={p.size * 1.3} viewBox="0 0 20 26" fill="none">
            <path d="M10 1 C15 4,21 10,19 17 C17 23,3 23,1 17 C-1 10,5 4,10 1Z" fill={p.color} />
          </svg>
        </div>
      ))}
    </div>
  );
}

export default function EditGuestPage() {
  const params = useParams();
  const router = useRouter();
  const invitationId = Number(params.id);
  const guestId = Number(params.guestId);

  const [form, setForm] = useState({ fullName: "", email: "", phone: "", guestCount: 1, note: "" });
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => { if (!invitationId || !guestId) return; loadGuest(); }, [invitationId, guestId]);

  const loadGuest = async () => {
    try {
      setIsLoading(true); setErrorMessage("");
      const guests = await getGuestsByInvitation(invitationId);
      const guest = guests.find(g => g.id === guestId);
      if (!guest) { setErrorMessage("Guest not found."); return; }
      setForm({ fullName: guest.fullName ?? "", email: guest.email ?? "", phone: guest.phone ?? "", guestCount: guest.guestCount ?? 1, note: guest.note ?? "" });
    } catch { setErrorMessage("Failed to load guest."); }
    finally { setIsLoading(false); }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: name === "guestCount" ? Number(value) : value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(""); setSuccessMessage("");
    if (!form.fullName || !form.email) { setErrorMessage("Full name and email are required."); return; }
    try {
      setIsSubmitting(true);
      await updateGuest(invitationId, guestId, form);
      setSuccessMessage("Guest updated successfully! Redirecting…");
      setTimeout(() => router.push(`/dashboard/invitations/${invitationId}/guests`), 1200);
    } catch { setErrorMessage("Failed to update guest."); }
    finally { setIsSubmitting(false); }
  };

  if (isLoading) {
    return (
      <>
        <style>{css}</style>
        <div className="eg-root">
          <div className="eg-bg" />
          <div className="loading-wrap">
            <div className="spinner spinner-lg" />
            <p className="loading-text">Loading guest details…</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{css}</style>
      <div className="eg-root">
        <div className="eg-bg" />
        <Petals />

        <div className="eg-inner">

          {/* Page header */}
          <div className="pg-header fu1">
            <div>
              <div className="pg-badge">✦ Wedding Admin</div>
              <h1 className="pg-title">Edit Guest</h1>
              <p className="pg-sub">Update guest information for invitation #{invitationId}</p>
            </div>
            <button className="btn-back" onClick={() => router.push(`/dashboard/invitations/${invitationId}/guests`)}>
              ← Guest List
            </button>
          </div>

          {errorMessage && <div className="alert alert-err">⚠ {errorMessage}</div>}
          {successMessage && (
            <div className="alert alert-succ">
              <span className="success-icon">✓</span> {successMessage}
            </div>
          )}

          {/* Form card */}
          <div className="card fu2">
            <div className="form-inner">

              {/* Guest avatar & name */}
              <div className="form-hero">
                <div className="guest-initial-circle">
                  {form.fullName?.charAt(0)?.toUpperCase() || "?"}
                </div>
                <div className="form-hero-name">{form.fullName || "Guest Name"}</div>
                <div className="form-hero-sub">Guest ID #{guestId}</div>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="form-grid">
                  <div>
                    <label className="field-label">Full Name *</label>
                    <input name="fullName" value={form.fullName} onChange={handleChange} className="field-input" placeholder="e.g. Sophie Martin" />
                  </div>
                  <div>
                    <label className="field-label">Email *</label>
                    <input name="email" value={form.email} onChange={handleChange} className="field-input" placeholder="guest@email.com" />
                  </div>
                  <div>
                    <label className="field-label">Phone</label>
                    <input name="phone" value={form.phone} onChange={handleChange} className="field-input" placeholder="+33 6 00 00 00 00" />
                  </div>
                  <div>
                    <label className="field-label">Guest Count</label>
                    <input type="number" min="1" name="guestCount" value={form.guestCount} onChange={handleChange} className="field-input" />
                  </div>
                  <div className="form-full">
                    <label className="field-label">Note</label>
                    <textarea name="note" value={form.note} onChange={handleChange} rows={4} className="field-textarea" placeholder="Dietary requirements, allergies, special notes…" />
                  </div>
                </div>

                <div className="form-actions">
                  <button type="submit" disabled={isSubmitting} className="btn-save">
                    {isSubmitting ? <><span className="spinner" /> Saving…</> : <>✓ Save Changes</>}
                  </button>
                  <button
                    type="button"
                    onClick={() => router.push(`/dashboard/invitations/${invitationId}/guests`)}
                    className="btn-cancel"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}