// Evaluation onboarding — shown the first time a member starts evaluating (then from "How it works").
// Three steps with illustrations; the last CTA verifies once (one code for every bidder this session).
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Btn } from '../components/ui.jsx';

const t = (en) => en;
const Blob = ({ c }) => <path d="M60 40C110-10 260-5 320 45s35 140-30 165-210 25-255-25S10 90 60 40z" fill={c} />;
const IlluVerify = () => <svg viewBox="0 0 360 230" className="onb-illu" aria-hidden><Blob c="#eef4e8" /><circle cx="300" cy="40" r="6" fill="#F5C451" /><circle cx="48" cy="176" r="4" fill="#5B4BD8" opacity=".5" /><rect x="128" y="22" width="104" height="186" rx="18" fill="#2A3466" /><rect x="136" y="36" width="88" height="158" rx="10" fill="#fff" /><rect x="166" y="28" width="28" height="4" rx="2" fill="#4B5694" /><text x="180" y="66" textAnchor="middle" fontWeight="600" fontSize="9" fill="#6B7280">Munafasat</text><text x="180" y="80" textAnchor="middle" fontWeight="700" fontSize="10" fill="#111827">Your code</text>{[0, 1, 2, 3, 4, 5].map((i) => <g key={i}><rect x={142 + i * 13.3} y="92" width="11" height="15" rx="3" fill={i < 4 ? "#eef4e8" : "#F3F4F6"} stroke={i < 4 ? "#6ba548" : "#E5E7EB"} /><text x={147.5 + i * 13.3} y="103" textAnchor="middle" fontWeight="700" fontSize="8" fill="#2A3466">{i < 4 ? "4826"[i] : ""}</text></g>)}<rect x="146" y="122" width="68" height="16" rx="8" fill="#6ba548" /><text x="180" y="133" textAnchor="middle" fontWeight="700" fontSize="7.5" fill="#fff">Verify</text><rect x="148" y="150" width="64" height="4" rx="2" fill="#E5E7EB" /><rect x="156" y="160" width="48" height="4" rx="2" fill="#E5E7EB" /><g transform="translate(228 112)"><path d="M32 0l30 12v22c0 20-13 36-30 44C15 70 2 54 2 34V12L32 0z" fill="#6ba548" /><path d="M32 8l22 9v17c0 15-9 27-22 33-13-6-22-18-22-33V17l22-9z" fill="#8fc06a" /><path d="M21 36l8 8 15-16" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g><g transform="translate(58 70)"><rect width="62" height="34" rx="10" fill="#fff" stroke="#E5E7EB" /><path d="M14 34l-4 10 14-10" fill="#fff" stroke="#E5E7EB" /><rect x="10" y="10" width="30" height="5" rx="2.5" fill="#5B4BD8" opacity=".75" /><rect x="10" y="20" width="42" height="4" rx="2" fill="#E5E7EB" /></g><path d="M300 160l4 8 8 4-8 4-4 8-4-8-8-4 8-4z" fill="#F5C451" /></svg>;
const IlluRead = () => <svg viewBox="0 0 360 230" className="onb-illu" aria-hidden><Blob c="#EEEAFE" /><g transform="rotate(-6 120 120)"><rect x="62" y="40" width="120" height="156" rx="8" fill="#fff" stroke="#E5E7EB" /></g><rect x="78" y="30" width="124" height="164" rx="8" fill="#fff" stroke="#D1D5DB" /><rect x="92" y="48" width="70" height="7" rx="3.5" fill="#2A3466" />{[64, 76, 88].map((y) => <rect key={y} x="92" y={y} width={y === 88 ? 60 : 96} height="4" rx="2" fill="#E5E7EB" />)}<rect x="88" y="100" width="104" height="22" rx="4" fill="#FEF3C7" stroke="#FCD34D" /><rect x="94" y="107" width="80" height="4" rx="2" fill="#B45309" opacity=".55" /><rect x="94" y="114" width="56" height="3" rx="1.5" fill="#B45309" opacity=".35" />{[132, 144, 156, 168].map((y) => <rect key={y} x="92" y={y} width={y === 168 ? 50 : 92} height="4" rx="2" fill="#E5E7EB" />)}<g transform="translate(150 118)"><circle cx="22" cy="22" r="20" fill="#fff" fillOpacity=".4" stroke="#2A3466" strokeWidth="6" /><path d="M37 37l18 18" stroke="#2A3466" strokeWidth="8" strokeLinecap="round" /></g><g transform="translate(222 46)"><rect width="112" height="122" rx="14" fill="#5B4BD8" /><path d="M18 18l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#fff" /><rect x="36" y="22" width="48" height="6" rx="3" fill="#fff" fillOpacity=".85" />{[[46, 70], [62, 54], [78, 82]].map(([y, w]) => <g key={y}><rect x="14" y={y} width="84" height="7" rx="3.5" fill="#fff" fillOpacity=".2" /><rect x="14" y={y} width={w} height="7" rx="3.5" fill="#fff" /></g>)}<rect x="14" y="96" width="44" height="14" rx="7" fill="#fff" /><text x="36" y="106" textAnchor="middle" fontWeight="700" fontSize="7.5" fill="#5B4BD8">Apply</text></g><path d="M216 120 C200 120 196 110 188 108" stroke="#5B4BD8" strokeWidth="2" strokeDasharray="4 4" fill="none" /><circle cx="44" cy="58" r="5" fill="#F5C451" /><circle cx="330" cy="196" r="6" fill="#6ba548" opacity=".5" /></svg>;
const IlluSign = () => <svg viewBox="0 0 360 230" className="onb-illu" aria-hidden><Blob c="#FDF2E3" />{[0, 1, 2].map((i) => <g key={i} transform={`translate(${46 + i * 8} ${52 + i * 40})`}><rect width="112" height="32" rx="9" fill="#fff" stroke="#E5E7EB" /><circle cx="16" cy="16" r="9" fill={i === 0 ? "#6ba548" : i === 1 ? "#eef4e8" : "#F3F4F6"} />{i === 0 && <path d="M12 16l3 3 6-6" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />}<rect x="32" y="10" width={i === 2 ? 50 : 64} height="5" rx="2.5" fill="#2A3466" opacity={i === 0 ? 1 : 0.55} /><rect x="32" y="19" width="40" height="4" rx="2" fill="#E5E7EB" /></g>)}<g transform="translate(186 26)"><rect width="150" height="176" rx="12" fill="#fff" stroke="#D1D5DB" /><path d="M30 70a45 45 0 0 1 90 0" stroke="#EEF0F3" strokeWidth="12" fill="none" strokeLinecap="round" /><path d="M30 70a45 45 0 0 1 78-30" stroke="#6ba548" strokeWidth="12" fill="none" strokeLinecap="round" /><text x="75" y="70" textAnchor="middle" fontWeight="700" fontSize="18" fill="#111827">86</text><rect x="22" y="96" width="106" height="52" rx="8" fill="#F0F7EA" stroke="#8fc06a" strokeDasharray="4 3" /><path d="M34 128c8-14 14-14 16-4s8 8 12-4 8-6 10 2 10 2 16-6" stroke="#2A3466" strokeWidth="2.4" fill="none" strokeLinecap="round" /><rect x="34" y="136" width="58" height="4" rx="2" fill="#6ba548" opacity=".55" /><g transform="translate(108 120) rotate(35)"><rect width="10" height="44" rx="3" fill="#2A3466" /><path d="M0 44l5 10 5-10z" fill="#F5C451" /></g></g><path d="M330 26l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#5B4BD8" opacity=".7" /><circle cx="176" cy="206" r="5" fill="#F5C451" /></svg>;
const STEPS = (role, t) => [
  {
    illu: <IlluVerify />,
    title: t("Verify once", "\u062A\u062D\u0642\u0642 \u0645\u0631\u0629 \u0648\u0627\u062D\u062F\u0629"),
    short: t("One code, all bidders", "\u0631\u0645\u0632 \u0648\u0627\u062D\u062F \u0644\u0643\u0644 \u0627\u0644\u0645\u0648\u0631\u062F\u064A\u0646"),
    body: t("A one-time code sent to your phone unlocks every bidder\u2019s offer for this session. Your access and each signature are logged with date and time.", "\u0631\u0645\u0632 \u0644\u0645\u0631\u0629 \u0648\u0627\u062D\u062F\u0629 \u064A\u064F\u0631\u0633\u0644 \u0625\u0644\u0649 \u062C\u0648\u0627\u0644\u0643 \u064A\u0641\u062A\u062D \u0639\u0631\u0648\u0636 \u0643\u0644 \u0627\u0644\u0645\u0648\u0631\u062F\u064A\u0646 \u0644\u0647\u0630\u0647 \u0627\u0644\u062C\u0644\u0633\u0629. \u064A\u064F\u0633\u062C\u0644 \u062F\u062E\u0648\u0644\u0643 \u0648\u0643\u0644 \u062A\u0648\u0642\u064A\u0639 \u0628\u0627\u0644\u062A\u0627\u0631\u064A\u062E \u0648\u0627\u0644\u0648\u0642\u062A."),
    points: [t("No code per vendor \u2014 just once", "\u0644\u0627 \u0631\u0645\u0632 \u0644\u0643\u0644 \u0645\u0648\u0631\u062F \u2014 \u0645\u0631\u0629 \u0648\u0627\u062D\u062F\u0629 \u0641\u0642\u0637"), t("The session ends when you leave the task", "\u062A\u0646\u062A\u0647\u064A \u0627\u0644\u062C\u0644\u0633\u0629 \u0639\u0646\u062F \u0645\u063A\u0627\u062F\u0631\u0629 \u0627\u0644\u0645\u0647\u0645\u0629")]
  },
  {
    illu: <IlluRead />,
    title: t("Read the offer and score it", "\u0627\u0642\u0631\u0623 \u0627\u0644\u0639\u0631\u0636 \u0648\u0642\u064A\u0651\u0645\u0647"),
    short: t("Documents + scoring guide", "\u0627\u0644\u0645\u0633\u062A\u0646\u062F\u0627\u062A \u0648\u062F\u0644\u064A\u0644 \u0627\u0644\u062A\u0642\u064A\u064A\u0645"),
    body: role === "legal" ? t("Every certificate the bidder submitted opens in the viewer, with the expiry dates the secretary recorded at opening. Expired or missing ones are flagged.", "\u062A\u0641\u062A\u062D \u0643\u0644 \u0634\u0647\u0627\u062F\u0629 \u0641\u064A \u0627\u0644\u0639\u0627\u0631\u0636 \u0645\u0639 \u062A\u0648\u0627\u0631\u064A\u062E \u0627\u0644\u0627\u0646\u062A\u0647\u0627\u0621 \u0627\u0644\u0645\u0633\u062C\u0644\u0629 \u0639\u0646\u062F \u0627\u0644\u0641\u062A\u062D.") : role === "finance" ? t("The financial offer and price schedule open in the viewer, with the variance from the estimate and the prices of the other bidders.", "\u064A\u0641\u062A\u062D \u0627\u0644\u0639\u0631\u0636 \u0627\u0644\u0645\u0627\u0644\u064A \u0648\u062C\u062F\u0648\u0644 \u0627\u0644\u0623\u0633\u0639\u0627\u0631 \u0641\u064A \u0627\u0644\u0639\u0627\u0631\u0636 \u0645\u0639 \u0627\u0644\u0641\u0631\u0642 \u0639\u0646 \u0627\u0644\u062A\u0642\u062F\u064A\u0631 \u0648\u0623\u0633\u0639\u0627\u0631 \u0627\u0644\u0645\u0648\u0631\u062F\u064A\u0646.") : t("Every document the bidder submitted opens here. Score each criterion with the scoring guide, tick the requirements as you read, and see who the vendor is and how they have delivered for us before.", "\u062A\u0641\u062A\u062D \u0643\u0644 \u0645\u0633\u062A\u0646\u062F\u0627\u062A \u0627\u0644\u0645\u0648\u0631\u062F \u0647\u0646\u0627. \u0642\u064A\u0651\u0645 \u0643\u0644 \u0645\u0639\u064A\u0627\u0631 \u0628\u062F\u0644\u064A\u0644 \u0627\u0644\u062A\u0642\u064A\u064A\u0645 \u0648\u062D\u062F\u062F \u0627\u0644\u0645\u062A\u0637\u0644\u0628\u0627\u062A \u0623\u062B\u0646\u0627\u0621 \u0627\u0644\u0642\u0631\u0627\u0621\u0629."),
    points: [t("Open the scoring guide for a criterion", "\u0627\u0641\u062A\u062D \u062F\u0644\u064A\u0644 \u0627\u0644\u062A\u0642\u064A\u064A\u0645 \u0644\u0623\u064A \u0645\u0639\u064A\u0627\u0631"), t("Tick each requirement as you read", "\u062D\u062F\u062F \u0643\u0644 \u0645\u062A\u0637\u0644\u0628 \u0623\u062B\u0646\u0627\u0621 \u0627\u0644\u0642\u0631\u0627\u0621\u0629")]
  },
  {
    illu: <IlluSign />,
    title: role === "legal" ? t("Check, decide, sign", "\u062A\u062D\u0642\u0642\u060C \u0642\u0631\u0631\u060C \u0648\u0642\u0651\u0639") : role === "finance" ? t("Price, preferences, sign", "\u0627\u0644\u0633\u0639\u0631\u060C \u0627\u0644\u062A\u0641\u0636\u064A\u0644\u0627\u062A\u060C \u0627\u0644\u062A\u0648\u0642\u064A\u0639") : t("Score, sign, next bidder", "\u0642\u064A\u0651\u0645\u060C \u0648\u0642\u0651\u0639\u060C \u0627\u0644\u0645\u0648\u0631\u062F \u0627\u0644\u062A\u0627\u0644\u064A"),
    short: t("E-sign every bidder", "\u0648\u0642\u0651\u0639 \u0644\u0643\u0644 \u0645\u0648\u0631\u062F"),
    body: role === "legal" ? t("Mark each document, decide compliance with a reason code, then e-sign. Non-compliant offers leave the ranking.", "\u062D\u062F\u062F \u062D\u0627\u0644\u0629 \u0643\u0644 \u0645\u0633\u062A\u0646\u062F \u0648\u0642\u0631\u0631 \u0627\u0644\u0645\u0637\u0627\u0628\u0642\u0629 \u0628\u0631\u0645\u0632 \u0627\u0644\u0633\u0628\u0628 \u062B\u0645 \u0648\u0642\u0651\u0639. \u062A\u062E\u0631\u062C \u0627\u0644\u0639\u0631\u0648\u0636 \u063A\u064A\u0631 \u0627\u0644\u0645\u0637\u0627\u0628\u0642\u0629 \u0645\u0646 \u0627\u0644\u062A\u0631\u062A\u064A\u0628.") : role === "finance" ? t("Confirm the evaluated price and preferences, then e-sign. The ranking unlocks when every bidder is signed.", "\u0623\u0643\u0651\u062F \u0627\u0644\u0633\u0639\u0631 \u0627\u0644\u0645\u0642\u064A\u0651\u0645 \u0648\u0627\u0644\u062A\u0641\u0636\u064A\u0644\u0627\u062A \u062B\u0645 \u0648\u0642\u0651\u0639. \u064A\u0638\u0647\u0631 \u0627\u0644\u062A\u0631\u062A\u064A\u0628 \u0628\u0639\u062F \u062A\u0648\u0642\u064A\u0639 \u0643\u0644 \u0627\u0644\u0645\u0648\u0631\u062F\u064A\u0646.") : t("Score each criterion, justify outliers, then e-sign with your name, role and time. The next bidder opens automatically.", "\u0642\u064A\u0651\u0645 \u0643\u0644 \u0645\u0639\u064A\u0627\u0631 \u0648\u0628\u0631\u0651\u0631 \u0627\u0644\u062F\u0631\u062C\u0627\u062A \u0627\u0644\u0627\u0633\u062A\u062B\u0646\u0627\u0626\u064A\u0629 \u062B\u0645 \u0648\u0642\u0651\u0639 \u0628\u0627\u0633\u0645\u0643 \u0648\u062F\u0648\u0631\u0643 \u0648\u0627\u0644\u0648\u0642\u062A. \u064A\u0641\u062A\u062D \u0627\u0644\u0645\u0648\u0631\u062F \u0627\u0644\u062A\u0627\u0644\u064A \u062A\u0644\u0642\u0627\u0626\u064A\u0627\u064B."),
    points: [t("Signed sheets become read-only", "\u062A\u0635\u0628\u062D \u0627\u0644\u0623\u0648\u0631\u0627\u0642 \u0627\u0644\u0645\u0648\u0642\u0639\u0629 \u0644\u0644\u0642\u0631\u0627\u0621\u0629 \u0641\u0642\u0637"), t("A return voids the signature, with the reason logged", "\u0627\u0644\u0625\u0639\u0627\u062F\u0629 \u062A\u0644\u063A\u064A \u0627\u0644\u062A\u0648\u0642\u064A\u0639 \u0645\u0639 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u0633\u0628\u0628")]
  }
];
const TIP = (role) => role === 'legal' ? 'An expired certificate isn’t automatically non-compliant — use reason code L-02 if it decides the outcome.'
  : role === 'finance' ? 'Prices more than 20% from the estimate are flagged and need your comment before you sign.'
  : 'Scores below 60 or 90 and above need a short justification — cite the page in the offer.';

export function Onboarding({ role, roleLabel, vendors, mode, onDone, onClose }) {
  const steps = STEPS(role, t);
  const [i, setI] = useState(0);
  const st = steps[i]; const last = i === steps.length - 1;
  return createPortal(
    <div className="onb-scrim" onClick={onClose}>
      <div role="dialog" aria-label="How evaluation works" className="onb" onClick={(e) => e.stopPropagation()} data-onboarding={mode}>
        <aside className="onb-side">
          <span className="cm-pill t-caption-medium blue">{roleLabel}</span>
          <h2 className="t-heading onb-h">Before you evaluate</h2>
          <span className="t-body-small muted">3 steps · {vendors} bidders waiting</span>
          <ol className="onb-steps">
            <span className="onb-line"><span style={{ height: `${(i / (steps.length - 1)) * 100}%` }} /></span>
            {steps.map((s, k) => (
              <li key={k}><button type="button" className={`onb-step${k < i ? ' done' : k === i ? ' on' : ''}`} onClick={() => setI(k)} data-onb-step={k}>
                <span className="onb-num t-body-medium">{k < i ? '✓' : k + 1}</span>
                <span className="cm-grow"><span className="t-body-medium">{s.title}</span><span className="t-caption muted">{s.short}</span></span>
              </button></li>
            ))}
          </ol>
          <div className="onb-tip"><span className="t-caption-medium muted cm-eyebrow">Good to know</span><span className="t-body-small">{TIP(role)}</span></div>
        </aside>
        <section className="onb-main">
          <button type="button" className="icon-btn onb-close" onClick={onClose} aria-label="Close">✕</button>
          <div className="onb-art" key={`i${i}`}>{st.illu}</div>
          <div className="onb-copy" key={`t${i}`}>
            <span className="t-caption-medium brand-text cm-eyebrow">Step {i + 1} of {steps.length}</span>
            <h3 className="onb-title">{st.title}</h3>
            <p className="t-body muted onb-body">{st.body}</p>
            <ul className="onb-points">{st.points.map((p) => <li key={p} className="t-body-small">✓ {p}</li>)}</ul>
          </div>
          <div className="onb-foot">
            <span className="onb-dots">{steps.map((_, k) => <span key={k} className={k === i ? 'on' : ''} />)}</span>
            {mode === 'first' && !last && <Btn variant="ghost" onClick={onDone} data-onb-skip>Skip intro</Btn>}
            {i > 0 && <Btn variant="secondary" onClick={() => setI(i - 1)}>Back</Btn>}
            {last ? <Btn variant="primary" onClick={onDone} data-onb-done>{mode === 'first' ? 'Verify and start' : 'Got it'}</Btn>
              : <Btn variant="primary" onClick={() => setI(i + 1)} data-onb-next>Next</Btn>}
          </div>
        </section>
      </div>
    </div>, document.body);
}

/* Intro seen per role (kept across visits when storage works). */
const seen = new Set();
export const introSeen = (role) => { if (seen.has(role)) return true; try { return localStorage.getItem(`munafasat.onb.${role}`) === '1'; } catch { return false; } };
export const markIntroSeen = (role) => { seen.add(role); try { localStorage.setItem(`munafasat.onb.${role}`, '1'); } catch { /* storage unavailable */ } };
