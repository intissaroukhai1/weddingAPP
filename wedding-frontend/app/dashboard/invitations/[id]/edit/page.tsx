"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getInvitationById, updateInvitation } from "@/lib/invitations";

const css = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Upright:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,300&display=swap');

:root {
  --blush: #f9ede8; --blush-mid: #f4d8d0;
  --rose: #d4726a; --rose-deep: #b85a52;
  --sage: #8aac8e; --sage-light: #e4f0e5;
  --gold: #c9a96e; --gold-light: #f0ddb8;
  --cream: #fdf8f3; --white: #ffffff;
  --ink: #2c1f1a; --ink-mid: #5c3d35; --ink-light: #9c7a72;
  --shadow: rgba(180,100,90,0.1); --shadow-lg: rgba(180,100,90,0.18);
  --blue: #5578cc; --blue-light: rgba(85,120,204,0.08);
}

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

.ei-root {
  min-height: 100vh;
  background: var(--cream);
  font-family: 'DM Sans', sans-serif;
  color: var(--ink);
  display: flex; flex-direction: column;
  position: relative; overflow-x: hidden;
}

.ei-bg {
  position: fixed; inset: 0; z-index: 0; pointer-events: none;
  background:
    radial-gradient(ellipse 70% 60% at -5% -5%,  rgba(249,220,215,0.6) 0%, transparent 55%),
    radial-gradient(ellipse 60% 50% at 105% -5%, rgba(200,222,202,0.4) 0%, transparent 55%),
    radial-gradient(ellipse 55% 45% at 50% 110%, rgba(240,220,180,0.3) 0%, transparent 60%),
    var(--cream);
}

/* Petals */
.petals { position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden; }
.petal  { position: absolute; top: -30px; animation: petalFall linear infinite; }
@keyframes petalFall {
  0%   { opacity: 0; transform: translateY(0) rotate(0deg); }
  6%   { opacity: 0.6; }
  92%  { opacity: 0.15; }
  100% { opacity: 0; transform: translateY(105vh) rotate(500deg); }
}

/* Floral corners */
.floral-tl { position: fixed; top: -40px; left: -40px; width: 360px; height: 360px; opacity: 0.09; z-index: 0; pointer-events: none; }
.floral-br { position: fixed; bottom: -40px; right: -40px; width: 340px; height: 340px; opacity: 0.08; z-index: 0; pointer-events: none; transform: rotate(180deg); }

.ei-inner {
  position: relative; z-index: 1;
  width: 100%; max-width: 960px; margin: 0 auto;
  padding: 48px 32px 80px; flex: 1;
}

@keyframes fadeUp {
  from { opacity: 0; transform: translateY(22px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes checkPop {
  0%   { transform: scale(0); }
  65%  { transform: scale(1.18); }
  100% { transform: scale(1); }
}
.fu1 { animation: fadeUp 0.75s 0.04s cubic-bezier(0.22,1,0.36,1) both; }
.fu2 { animation: fadeUp 0.75s 0.14s cubic-bezier(0.22,1,0.36,1) both; }
.fu3 { animation: fadeUp 0.75s 0.24s cubic-bezier(0.22,1,0.36,1) both; }

/* ── Page header ── */
.pg-header {
  display: flex; flex-wrap: wrap; gap: 20px;
  align-items: center; justify-content: space-between;
  margin-bottom: 36px;
}
.pg-badge {
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 10px; font-weight: 500; letter-spacing: 0.22em; text-transform: uppercase;
  color: var(--blue); background: var(--blue-light);
  border: 1px solid rgba(85,120,204,0.22);
  border-radius: 50px; padding: 5px 13px; margin-bottom: 12px;
}
.pg-title {
  font-family: 'Cormorant Upright', Georgia, serif;
  font-size: 50px; font-weight: 500; color: var(--ink);
  line-height: 1.02; letter-spacing: -0.01em;
}
.pg-sub { font-size: 14px; font-weight: 300; color: var(--ink-light); margin-top: 7px; }

/* Buttons */
.btn-back {
  font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 500;
  padding: 12px 22px; border-radius: 50px; cursor: pointer;
  background: rgba(255,255,255,0.9); border: 1px solid rgba(212,114,106,0.25);
  color: var(--ink-mid); transition: background 0.2s, transform 0.2s, box-shadow 0.2s;
  display: inline-flex; align-items: center; gap: 7px;
  box-shadow: 0 4px 14px var(--shadow);
}
.btn-back:hover { background: var(--blush); transform: translateY(-1px); box-shadow: 0 6px 20px var(--shadow-lg); }

.btn-save {
  font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 500;
  padding: 15px 36px; border-radius: 50px; border: none; cursor: pointer;
  background: linear-gradient(135deg, var(--blue) 0%, #3a5bb0 100%);
  color: #fff; box-shadow: 0 8px 26px rgba(85,120,204,0.38);
  transition: transform 0.2s, box-shadow 0.2s;
  display: inline-flex; align-items: center; gap: 8px;
  position: relative; overflow: hidden;
}
.btn-save::before {
  content: ''; position: absolute; top: 0; left: -100%;
  width: 60%; height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent);
  transition: left 0.55s;
}
.btn-save:hover::before { left: 150%; }
.btn-save:hover { transform: translateY(-2px); box-shadow: 0 12px 34px rgba(85,120,204,0.44); }
.btn-save:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }

.btn-cancel {
  font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 500;
  padding: 14px 28px; border-radius: 50px; cursor: pointer;
  background: rgba(255,255,255,0.85); border: 1.5px solid rgba(212,114,106,0.22);
  color: var(--ink-mid); transition: background 0.2s, transform 0.2s;
  display: inline-flex; align-items: center; gap: 7px;
}
.btn-cancel:hover { background: var(--blush); transform: translateY(-1px); }

/* Alerts */
.alert { border-radius: 16px; padding: 14px 20px; font-size: 13px; display: flex; align-items: center; gap: 10px; margin-bottom: 22px; }
.alert-err  { background: rgba(212,114,106,0.09); border: 1px solid rgba(212,114,106,0.3); color: var(--rose-deep); }
.alert-succ { background: var(--sage-light); border: 1px solid rgba(138,172,142,0.4); color: #3a7a50; }
.succ-icon  { animation: checkPop 0.4s 0.05s cubic-bezier(0.34,1.56,0.64,1) both; font-size: 17px; }

/* ── Form card ── */
.form-card {
  background: rgba(255,255,255,0.88);
  border: 1px solid rgba(85,120,204,0.12);
  border-radius: 32px;
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  box-shadow: 0 16px 60px var(--shadow);
  overflow: hidden;
}

/* Card banner */
.card-banner {
  background: linear-gradient(135deg, rgba(220,232,255,0.45) 0%, rgba(255,248,240,0.4) 50%, rgba(200,222,202,0.25) 100%);
  border-bottom: 1px solid rgba(85,120,204,0.1);
  padding: 32px 44px;
  display: flex; align-items: center; gap: 20px;
  position: relative; overflow: hidden;
}
.card-banner::after {
  content: '✏️';
  position: absolute; right: 40px; top: 50%; transform: translateY(-50%);
  font-size: 44px; opacity: 0.2;
}

/* Invitation preview strip */
.inv-preview {
  display: flex; align-items: center; gap: 16px;
}
.inv-initial {
  width: 56px; height: 56px; border-radius: 50%;
  background: linear-gradient(135deg, rgba(85,120,204,0.15), rgba(212,114,106,0.12));
  display: flex; align-items: center; justify-content: center;
  font-family: 'Cormorant Upright', serif; font-size: 22px; font-weight: 500; color: var(--blue);
  border: 2px solid rgba(255,255,255,0.8); box-shadow: 0 4px 14px var(--shadow);
  flex-shrink: 0;
}
.inv-meta h3 {
  font-family: 'Cormorant Upright', serif; font-size: 22px; font-weight: 500; color: var(--ink);
}
.inv-meta p { font-size: 13px; color: var(--ink-light); margin-top: 3px; font-weight: 300; }

/* Form body */
.form-body { padding: 40px 44px 44px; }
@media (max-width: 640px) {
  .form-body { padding: 28px 22px 32px; }
  .card-banner { padding: 24px 22px; }
  .card-banner::after { display: none; }
}

/* Section titles */
.section-title {
  font-family: 'Cormorant Upright', serif;
  font-size: 18px; font-weight: 500; color: var(--ink);
  display: flex; align-items: center; gap: 10px;
  margin-bottom: 20px; margin-top: 32px;
  padding-bottom: 10px; border-bottom: 1px solid rgba(85,120,204,0.1);
}
.section-title:first-of-type { margin-top: 0; }
.section-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--blue); opacity: 0.7; flex-shrink: 0; }

/* Form grid */
.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
@media (max-width: 640px) { .form-grid { grid-template-columns: 1fr; } }
.col-2 { grid-column: 1 / -1; }

/* Fields */
.field { display: flex; flex-direction: column; }
.field-label {
  font-size: 11px; font-weight: 500; letter-spacing: 0.12em; text-transform: uppercase;
  color: var(--ink-mid); margin-bottom: 8px;
}
.field-required { color: var(--rose); margin-left: 3px; }

.field-input, .field-textarea {
  width: 100%; background: rgba(253,248,243,0.75);
  border: 1.5px solid rgba(85,120,204,0.15);
  border-radius: 16px; padding: 14px 18px;
  font-size: 14px; color: var(--ink); outline: none;
  transition: border-color 0.22s, box-shadow 0.22s, background 0.22s;
  font-family: 'DM Sans', sans-serif;
}
.field-input:focus, .field-textarea:focus {
  border-color: var(--blue);
  box-shadow: 0 0 0 4px rgba(85,120,204,0.1);
  background: var(--white);
}
.field-input::placeholder, .field-textarea::placeholder { color: var(--ink-light); opacity: 0.7; }

/* Color picker */
.color-field-wrap {
  display: flex; align-items: center; gap: 12px;
  background: rgba(253,248,243,0.75);
  border: 1.5px solid rgba(85,120,204,0.15);
  border-radius: 16px; padding: 10px 18px;
  transition: border-color 0.22s, box-shadow 0.22s; cursor: pointer;
}
.color-field-wrap:focus-within { border-color: var(--blue); box-shadow: 0 0 0 4px rgba(85,120,204,0.1); }
.color-swatch {
  width: 32px; height: 32px; border-radius: 50%;
  border: 2px solid rgba(255,255,255,0.9);
  box-shadow: 0 2px 8px rgba(0,0,0,0.12); flex-shrink: 0;
}
.color-input { position: absolute; opacity: 0; width: 32px; height: 32px; cursor: pointer; }
.color-value { font-size: 13px; color: var(--ink-mid); font-family: monospace; letter-spacing: 0.06em; }

/* URL fields */
.url-wrap { position: relative; }
.url-icon { position: absolute; left: 16px; top: 50%; transform: translateY(-50%); font-size: 14px; color: var(--ink-light); pointer-events: none; }
.url-wrap .field-input { padding-left: 40px; }

/* Form actions */
.form-actions {
  display: flex; flex-wrap: wrap; gap: 12px; align-items: center;
  margin-top: 36px; padding-top: 28px;
  border-top: 1px solid rgba(85,120,204,0.1);
}
.actions-hint { font-size: 12px; color: var(--ink-light); margin-left: auto; font-style: italic; }
@media (max-width: 580px) { .actions-hint { display: none; } }

/* Loading */
.loading-wrap {
  min-height: 100vh; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 18px;
  position: relative; z-index: 1;
}
.loading-text { font-family: 'Cormorant Upright', serif; font-size: 22px; color: var(--ink-light); font-style: italic; }

/* Footer */
.ei-footer {
  position: relative; z-index: 1; text-align: center; padding: 28px;
  font-size: 11px; letter-spacing: 0.18em; text-transform: uppercase;
  color: var(--ink-light); opacity: 0.45; font-family: 'Cormorant Upright', serif;
}

@keyframes spin { to { transform: rotate(360deg); } }
.spinner     { width: 14px; height: 14px; border: 2px solid rgba(255,255,255,0.35); border-top-color: #fff; border-radius: 50%; animation: spin 0.7s linear infinite; }
.spinner-lg  { width: 36px; height: 36px; border: 3px solid rgba(212,114,106,0.2); border-top-color: var(--rose); border-radius: 50%; animation: spin 0.8s linear infinite; }

@media (max-width: 768px) {
  .pg-title { font-size: 38px; }
  .ei-inner { padding: 32px 18px 60px; }
}
`;

function Petals() {
  const data = Array.from({ length: 14 }, (_, i) => ({
    id: i, left: `${(i * 7.2 + 2) % 100}%`,
    size: 7 + (i % 5) * 2.6,
    dur: `${11 + (i % 6) * 2.5}s`, delay: `${-(i * 2.1)}s`,
    color: i % 3 === 0 ? "rgba(212,114,106,0.45)" : i % 3 === 1 ? "rgba(249,216,210,0.6)" : "rgba(200,222,202,0.4)",
  }));
  return (
    <div className="petals">
      {data.map(p => (
        <div key={p.id} className="petal" style={{ left: p.left, animationDuration: p.dur, animationDelay: p.delay }}>
          <svg width={p.size} height={p.size * 1.35} viewBox="0 0 20 27" fill="none">
            <path d="M10 1 C15 5,21 11,18 18 C16 24,4 24,2 18 C-1 11,5 5,10 1Z" fill={p.color} />
          </svg>
        </div>
      ))}
    </div>
  );
}

function FloralSvg({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 360 360" fill="none" xmlns="http://www.w3.org/2000/svg">
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => {
        const r = (a * Math.PI) / 180;
        const cx = 180 + Math.cos(r) * 115;
        const cy = 180 + Math.sin(r) * 115;
        return <ellipse key={i} cx={cx} cy={cy} rx="16" ry="28"
          transform={`rotate(${a + 90} ${cx} ${cy})`}
          fill={i % 2 === 0 ? "#5578cc" : "#d4726a"} opacity="0.5" />;
      })}
      <circle cx="180" cy="180" r="22" fill="#c9a96e" opacity="0.35" />
      <circle cx="180" cy="180" r="130" stroke="#5578cc" strokeWidth="0.5" opacity="0.2" />
    </svg>
  );
}

export default function EditInvitationPage() {
  const params = useParams();
  const router = useRouter();
  const invitationId = Number(params.id);

  const [form, setForm] = useState({
    brideName: "", groomName: "", title: "",
    eventDate: "", eventTime: "",
    locationName: "", locationAddress: "",
    googleMapsUrl: "", message: "",
    backgroundImageUrl: "", musicUrl: "",
    themeColor: "#D4A373",
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => { if (!invitationId) return; loadInvitation(); }, [invitationId]);

  const loadInvitation = async () => {
    try {
      setIsLoading(true); setErrorMessage("");
      const data = await getInvitationById(invitationId);
      setForm({
        brideName: data.brideName ?? "", groomName: data.groomName ?? "",
        title: data.title ?? "",
        eventDate: data.eventDate ? data.eventDate.split("T")[0] : "",
        eventTime: data.eventTime ?? "",
        locationName: data.locationName ?? "", locationAddress: data.locationAddress ?? "",
        googleMapsUrl: data.googleMapsUrl ?? "", message: data.message ?? "",
        backgroundImageUrl: data.backgroundImageUrl ?? "", musicUrl: data.musicUrl ?? "",
        themeColor: data.themeColor ?? "#D4A373",
      });
    } catch { setErrorMessage("Failed to load invitation."); }
    finally { setIsLoading(false); }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(""); setSuccessMessage("");
    if (!form.brideName || !form.groomName || !form.title || !form.eventDate || !form.locationName) {
      setErrorMessage("Bride name, groom name, title, event date and location are required.");
      return;
    }
    try {
      setIsSubmitting(true);
      await updateInvitation(invitationId, { ...form, eventDate: `${form.eventDate}T00:00:00Z` });
      setSuccessMessage("Invitation updated successfully! Redirecting…");
      setTimeout(() => router.push("/dashboard"), 1200);
    } catch { setErrorMessage("Failed to update invitation."); }
    finally { setIsSubmitting(false); }
  };

  if (isLoading) {
    return (
      <>
        <style>{css}</style>
        <div className="ei-root">
          <div className="ei-bg" />
          <FloralSvg className="floral-tl" />
          <Petals />
          <div className="loading-wrap">
            <div className="spinner-lg" />
            <p className="loading-text">Loading invitation details…</p>
          </div>
        </div>
      </>
    );
  }

  const coupleName = form.brideName && form.groomName ? `${form.brideName} & ${form.groomName}` : "Couple";

  return (
    <>
      <style>{css}</style>
      <div className="ei-root">
        <div className="ei-bg" />
        <FloralSvg className="floral-tl" />
        <FloralSvg className="floral-br" />
        <Petals />

        <main className="ei-inner">

          {/* Header */}
          <div className="pg-header fu1">
            <div>
              <div className="pg-badge">✦ Wedding Admin ✦</div>
              <h1 className="pg-title">Edit Invitation</h1>
              <p className="pg-sub">Update invitation #{invitationId} · {coupleName}</p>
            </div>
            <button className="btn-back" onClick={() => router.push("/dashboard")}>← Dashboard</button>
          </div>

          {errorMessage && <div className="alert alert-err fu2">⚠ {errorMessage}</div>}
          {successMessage && (
            <div className="alert alert-succ fu2">
              <span className="succ-icon">✓</span> {successMessage}
            </div>
          )}

          {/* Form card */}
          <div className="form-card fu2">

            {/* Banner */}
            <div className="card-banner">
              <div className="inv-preview">
                <div className="inv-initial">
                  {form.brideName?.charAt(0)?.toUpperCase() || "?"}
                </div>
                <div className="inv-meta">
                  <h3>{coupleName}</h3>
                  <p>{form.title || "Wedding Invitation"} · ID #{invitationId}</p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-body">

                {/* Couple */}
                <div className="section-title">
                  <span className="section-dot" /> Couple Information
                </div>
                <div className="form-grid">
                  <div className="field">
                    <label className="field-label">Bride Name <span className="field-required">*</span></label>
                    <input name="brideName" value={form.brideName} onChange={handleChange} className="field-input" />
                  </div>
                  <div className="field">
                    <label className="field-label">Groom Name <span className="field-required">*</span></label>
                    <input name="groomName" value={form.groomName} onChange={handleChange} className="field-input" />
                  </div>
                  <div className="field col-2">
                    <label className="field-label">Invitation Title <span className="field-required">*</span></label>
                    <input name="title" value={form.title} onChange={handleChange} className="field-input" />
                  </div>
                </div>

                {/* Event details */}
                <div className="section-title">
                  <span className="section-dot" /> Event Details
                </div>
                <div className="form-grid">
                  <div className="field">
                    <label className="field-label">Event Date <span className="field-required">*</span></label>
                    <input type="date" name="eventDate" value={form.eventDate} onChange={handleChange} className="field-input" />
                  </div>
                  <div className="field">
                    <label className="field-label">Event Time</label>
                    <input name="eventTime" value={form.eventTime} onChange={handleChange} className="field-input" placeholder="18:30" />
                  </div>
                  <div className="field">
                    <label className="field-label">Location Name <span className="field-required">*</span></label>
                    <input name="locationName" value={form.locationName} onChange={handleChange} className="field-input" />
                  </div>
                  <div className="field">
                    <label className="field-label">Location Address</label>
                    <input name="locationAddress" value={form.locationAddress} onChange={handleChange} className="field-input" />
                  </div>
                  <div className="field col-2">
                    <label className="field-label">Google Maps URL</label>
                    <div className="url-wrap">
                      <span className="url-icon">🗺</span>
                      <input name="googleMapsUrl" value={form.googleMapsUrl} onChange={handleChange} className="field-input" placeholder="https://maps.google.com/..." />
                    </div>
                  </div>
                </div>

                {/* Personalisation */}
                <div className="section-title">
                  <span className="section-dot" /> Personalisation
                </div>
                <div className="form-grid">
                  <div className="field">
                    <label className="field-label">Theme Color</label>
                    <div className="color-field-wrap">
                      <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                        <div className="color-swatch" style={{ background: form.themeColor }} />
                        <input type="color" name="themeColor" value={form.themeColor} onChange={handleChange} className="color-input" />
                      </div>
                      <span className="color-value">{form.themeColor.toUpperCase()}</span>
                    </div>
                  </div>
                  <div className="field">
                    <label className="field-label">Background Image URL</label>
                    <div className="url-wrap">
                      <span className="url-icon">🖼</span>
                      <input name="backgroundImageUrl" value={form.backgroundImageUrl} onChange={handleChange} className="field-input" placeholder="https://example.com/photo.jpg" />
                    </div>
                  </div>
                  <div className="field">
                    <label className="field-label">Music URL</label>
                    <div className="url-wrap">
                      <span className="url-icon">🎵</span>
                      <input name="musicUrl" value={form.musicUrl} onChange={handleChange} className="field-input" placeholder="https://example.com/song.mp3" />
                    </div>
                  </div>
                  <div className="field col-2">
                    <label className="field-label">Personal Message</label>
                    <textarea name="message" value={form.message} onChange={handleChange} rows={4} className="field-textarea" placeholder="Your personal invitation message…" />
                  </div>
                </div>

                {/* Actions */}
                <div className="form-actions">
                  <button type="submit" disabled={isSubmitting} className="btn-save">
                    {isSubmitting ? <><span className="spinner" /> Saving…</> : <>✓ Save Changes</>}
                  </button>
                  <button type="button" onClick={() => router.push("/dashboard")} className="btn-cancel">Cancel</button>
                  <span className="actions-hint">Fields marked <span style={{ color: "var(--rose)" }}>*</span> are required</span>
                </div>

              </div>
            </form>
          </div>
        </main>

        <footer className="ei-footer">✦ &nbsp; Wedding Management Portal &nbsp; ✦</footer>
      </div>
    </>
  );
}