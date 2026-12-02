// Bid Evaluation Committee — scoring, legal, finance, report, verification and selection (design-review Epic F).
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTask, ReviewHeader } from '../components/ReviewKit.jsx';
import { Icon, Btn } from '../components/ui.jsx';
import { Input, TextArea, Select, Dialog } from '../components/FormKit.jsx';
import { AiSpark } from '../components/AiKit.jsx';
import { useStore } from '../state/store.jsx';
import { downloadPdf } from '../lib/pdf.js';
import { fmtSar } from '../committee/committee.js';
import {
  BEC, ROLE_LABEL, TECH_MANAGER, LEGAL_CHECKS, LEGAL_REASONS, PREF_SOURCES, VARIANCE_FLAG, becPerson,
  sheetOf, signed, techCriteria, techPassing, techTotal, needsWhy, evalVendors, sheetMissing, variance, isFlagged, prefPct, adjusted, ranking,
  roleOfStep, verifyRow, sign, fmtPct, riyadh,
} from '../committee/evaluation.js';
import { offerDocs, vendorInsight, aiWeighted, vendorIntel, legalInsight } from '../committee/offerDocs.js';
import { useOpening, useCommitteeGate, Viewer, Pill, Card } from './Committee.jsx';
import { Onboarding, introSeen, markIntroSeen } from './Onboarding.jsx';

const ROLE_PERSON = { technical: () => becPerson('technical'), legal: () => becPerson('legal'), finance: () => becPerson('finance') };
const initials = (n = '') => n.split(/\s+/).filter((w) => /^[A-Z]/.test(w)).slice(0, 2).map((w) => w[0]).join('');
const Initials = ({ name }) => <span className="ev-initials t-caption-medium">{initials(name)}</span>;
const verified = new Set(); // one-time code per task, for this session

/** The evaluation part of the opening, and setters. */
function useEval() {
  const { task } = useTask();
  const { state, dispatch } = useStore();
  const op = useOpening();
  const { o, set } = op;
  const ev = o.eval ?? { sheets: {} };
  const evNow = (c) => c.eval ?? { sheets: {} };
  const setEval = (p) => set((c) => ({ eval: { ...evNow(c), ...p } }));
  const setSheet = (role, vid, p) => set((c) => { const e = evNow(c); return { eval: { ...e, sheets: { ...e.sheets, [role]: { ...(e.sheets[role] ?? {}), [vid]: { ...(e.sheets[role]?.[vid] ?? {}), ...p, touched: true } } } } }; });
  const log = (en, by) => [...(ev.log ?? []), { at: new Date().toISOString(), by, en, ar: en }];
  /** Void signed sheets (a return) — the reason is kept on the sheet and in the case log. */
  const voided = (role, vids, reason, by) => {
    const sh = { ...(ev.sheets[role] ?? {}) };
    for (const v of vids) { const s = sh[v] ?? {}; sh[v] = { ...s, sig: undefined, voids: [...(s.voids ?? []), { at: new Date().toISOString(), by, reason }] }; }
    return { ...o, eval: { ...ev, sheets: { ...ev.sheets, [role]: sh }, log: log(`${ROLE_LABEL[role].en} signature voided (${vids.length}) — ${reason}`, by) } };
  };
  /** Send the case back to an earlier step: it reopens with the given opening. */
  const reopen = (n, opening) => {
    const id = `TSK-4433-${n}`;
    dispatch({ type: 'rfp', req: id, patch: { opening, reopened: true } });
    if (state.done[id]) dispatch({ type: 'undo', task: id });
    dispatch({ type: 'rfp', req: task.id, patch: { opening: null } }); // this step now waits on the reopened one
    return true;
  };
  return { ...op, task: { ...task, amount: op.ct.amount }, ev, setEval, setSheet, voided, log, reopen };
}

/* ── small parts ───────────────────────────────────────────────────── */
function Gauge({ value, pass, size = 76 }) {
  const r = size / 2 - 7, c = 2 * Math.PI * r, ok = value >= pass;
  const a = (pass / 100) * 2 * Math.PI - Math.PI / 2;
  return (
    <svg width={size} height={size} className="ev-gauge" data-gauge={Math.round(value)} aria-label={`Weighted score ${value.toFixed(1)} of 100`}>
      <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--bg-track)" strokeWidth={7} fill="none" />
      <circle cx={size / 2} cy={size / 2} r={r} stroke={ok ? 'var(--brand-500)' : value ? '#d97706' : 'var(--bg-track)'} strokeWidth={7} fill="none" strokeLinecap="round"
        strokeDasharray={`${(Math.min(100, value) / 100) * c} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: 'stroke-dasharray .5s ease' }} />
      <line x1={size / 2 + (r - 6) * Math.cos(a)} y1={size / 2 + (r - 6) * Math.sin(a)} x2={size / 2 + (r + 6) * Math.cos(a)} y2={size / 2 + (r + 6) * Math.sin(a)} stroke="var(--ink-primary)" strokeWidth={2} />
      <text x="50%" y="50%" textAnchor="middle" fontSize="17" fontWeight="600" fill="var(--ink-primary)">{value ? value.toFixed(1) : '—'}</text>
      <text x="50%" y="68%" textAnchor="middle" fontSize="10" fill="var(--ink-muted)">/ 100</text>
    </svg>
  );
}
/** The e-signature stamp: name, role, committee, date and time (Riyadh). */
export function Stamp({ sig, compact }) {
  if (compact) return <span className="ev-stamp-mini t-caption-medium" title={`${sig.by.name} · ${riyadh(sig.at)}`} data-stamp-mini>✎ {riyadh(sig.at)}</span>;
  return (
    <div className="ev-stamp" data-stamp>
      <span className="t-caption-medium ev-stamp-head">✎ Electronically signed</span>
      <span className="ev-stamp-name">{sig.by.name}</span>
      <span className="t-body-small muted">{sig.role.en} · {sig.committee.en}</span>
      <span className="t-caption muted">{riyadh(sig.at)} · Riyadh</span>
    </div>
  );
}
const statusOf = (s) => (s.sig ? 'signed' : s.touched ? 'progress' : 'new');
const StatusPill = ({ s }) => {
  const k = statusOf(s);
  return k === 'signed' ? <Pill tone="green" data-sheet-status="signed">Signed</Pill> : k === 'progress' ? <Pill tone="blue" data-sheet-status="progress">In progress</Pill> : <Pill data-sheet-status="new">Not started</Pill>;
};
const CiteChip = ({ c, onJump }) => (
  <button type="button" className="ev-cite t-caption" onClick={() => onJump(c)} data-cite={`${c.doc}:${c.block}`}><Icon name="icon-file" size={11} />{c.label}<span className="muted">· p.{c.page + 1}</span></button>
);

/* ── One-time code (emulated) ──────────────────────────────────────── */
function OtpDialog({ person, count, onOk, onClose }) {
  const [code] = useState(() => String(Math.floor(100000 + Math.random() * 900000)));
  const [digits, setDigits] = useState(Array(6).fill(''));
  const [tries, setTries] = useState(0);
  const [err, setErr] = useState(false);
  const [left, setLeft] = useState(60);
  const [ok, setOk] = useState(false);
  const refs = useRef([]);
  const locked = tries >= 3;
  const phone = `+966 5• ••• ${String(person.id.length * 37 + 1000).slice(-4)}`;
  useEffect(() => { const id = setInterval(() => setLeft((x) => Math.max(0, x - 1)), 1000); return () => clearInterval(id); }, []);
  useEffect(() => { setTimeout(() => refs.current[0]?.focus(), 50); }, []);
  const check = (ds) => {
    if (ds.join('') === code) { setOk(true); setTimeout(onOk, 500); }
    else { setTries((n) => n + 1); setErr(true); setTimeout(() => { setErr(false); setDigits(Array(6).fill('')); refs.current[0]?.focus(); }, 450); }
  };
  const put = (i, v) => {
    const clean = v.replace(/\D/g, '');
    if (clean.length > 1) { const ds = clean.slice(0, 6).split(''); while (ds.length < 6) ds.push(''); setDigits(ds); if (ds.every(Boolean)) check(ds); return; }
    const ds = [...digits]; ds[i] = clean; setDigits(ds);
    if (clean && i < 5) refs.current[i + 1]?.focus();
    if (ds.every(Boolean)) check(ds);
  };
  return (
    <Dialog open onClose={onClose} className="sheet ev-otp" title={locked ? 'Too many attempts' : 'Verify to unlock the offers'}
      sub={locked ? 'Access to offers is locked for 15 minutes. Your administrator has been notified.' : `Enter the 6-digit code sent to ${phone} to unlock all ${count} offers for this session.`}>
      <div className="stack-sm" data-otp>
        {!locked && <>
          <div className={`ev-otp-digits${err ? ' shake' : ''}${ok ? ' ok' : ''}`}>
            {digits.map((d, i) => <input key={i} ref={(el) => { refs.current[i] = el; }} value={d} inputMode="numeric" maxLength={6} aria-label={`Digit ${i + 1}`} data-otp-digit={i}
              onChange={(e) => put(i, e.target.value)} onKeyDown={(e) => { if (e.key === 'Backspace' && !d && i > 0) refs.current[i - 1]?.focus(); }} />)}
          </div>
          <div className="ev-otp-meta t-caption">
            <span className={tries ? 'danger' : 'muted'}>{tries ? `Wrong code · ${3 - tries} attempt${3 - tries > 1 ? 's' : ''} left` : 'Valid for 5 minutes'}</span>
            {left > 0 ? <span className="muted">Resend in {left}s</span> : <button type="button" className="link-btn t-caption" onClick={() => setLeft(60)} data-otp-resend>Resend code</button>}
          </div>
        </>}
        <div className="ev-otp-demo t-caption" data-otp-demo={code}>
          <span className="ev-otp-tag">Prototype SMS</span><span>Code <strong>{code}</strong></span>
          {!locked ? <button type="button" onClick={() => put(0, code)} data-otp-fill>Fill</button> : <button type="button" onClick={() => setTries(0)}>Unlock</button>}
        </div>
        <p className="t-caption muted" style={{ textAlign: 'center', margin: 0 }}>One code for every bidder — access is logged with date and time.</p>
      </div>
    </Dialog>
  );
}

/* ── Technical scoring — AI suggestion stays behind a chip until asked ── */
function TechInputs({ s, v, rfp, ro, set, jump, others }) {
  const cs = techCriteria(rfp); const total = techTotal(s, rfp); const pass = techPassing(rfp);
  const ai = vendorInsight(v, rfp); const aiTotal = aiWeighted(v, rfp);
  const [open, setOpen] = useState(null);
  const [notes, setNotes] = useState({});
  const scored = cs.filter((c) => s.scores?.[c.key]?.score != null).length;
  const setScore = (k, p) => set({ scores: { ...(s.scores ?? {}), [k]: { ...(s.scores?.[k] ?? {}), ...p } } });
  const applyAll = () => set({ scores: Object.fromEntries(cs.map((c) => { const a = ai.criteria[c.key]; const cur = s.scores?.[c.key] ?? {}; return [c.key, { score: a.score, why: cur.why?.trim() ? cur.why : needsWhy(a.score) ? a.en : cur.why }]; })) });
  return (
    <div className="stack-sm" data-tech-inputs>
      <section className="ev-box ev-score-head">
        <Gauge value={total} pass={pass} />
        <span className="cm-grow"><span className="t-caption-medium muted cm-eyebrow">Your weighted score</span>
          <span>{scored === 0 ? <Pill>Not scored yet</Pill> : scored < cs.length ? <Pill tone="blue">{scored} of {cs.length} scored</Pill> : total >= pass ? <Pill tone="green" data-tech-verdict="pass">Passes · mark {pass}</Pill> : <Pill tone="amber" data-tech-verdict="fail">Below the {pass} mark</Pill>}</span></span>
        {!ro && <button type="button" className="ev-ai-all t-caption-medium" onClick={applyAll} data-ai-apply-all title={`AI estimate ${aiTotal} · compared with ${others} other bidders`}><AiSpark size={12} />Use AI scores · {aiTotal}</button>}
      </section>
      {cs.map((c) => {
        const sc = s.scores?.[c.key]; const val = sc?.score; const req = needsWhy(val); const a = ai.criteria[c.key];
        const diff = val != null ? val - a.score : 0; const isOpen = open === c.key;
        const showWhy = req || !!sc?.why || notes[c.key];
        return (
          <section key={c.key} className={`ev-box ev-crit${isOpen ? ' open' : ''}`} data-criterion={c.key}>
            <div className="ev-crit-top"><span className="t-body-medium cm-grow">{c.en}</span><span className="cm-pill t-caption-medium">{c.weight}%</span></div>
            <div className="ev-crit-score">
              <span className="ev-range">
                <span className="ev-range-fill" style={{ width: `${val ?? 0}%` }} />
                {isOpen && <span className="ev-range-ai" style={{ left: `${a.score}%` }} />}
                <input type="range" min={0} max={100} step={5} disabled={ro} value={val ?? 0} onChange={(e) => setScore(c.key, { score: Number(e.target.value) })} aria-label={`${c.en} slider`} />
              </span>
              <Input type="number" min={0} max={100} disabled={ro} value={val ?? ''} placeholder="—" className="ev-num" data-score={c.key}
                onChange={(e) => setScore(c.key, { score: e.target.value === '' ? undefined : Math.max(0, Math.min(100, Number(e.target.value))) })} />
            </div>
            <div className="ev-crit-foot">
              <button type="button" className={`ev-ai-chip t-caption-medium${isOpen ? ' on' : ''}`} onClick={() => setOpen(isOpen ? null : c.key)} data-ai-chip={c.key} aria-expanded={isOpen}>
                <AiSpark size={11} />AI suggests {a.score}<span className={`ev-conf ${a.confidence}`} />
              </button>
              {val != null && Math.abs(diff) >= 15 && <span className="t-caption amber">{Math.abs(diff)} {diff > 0 ? 'above' : 'below'} AI</span>}
              {!showWhy && !ro && <button type="button" className="link-btn t-caption ev-push" onClick={() => setNotes({ ...notes, [c.key]: true })} data-add-why={c.key}>+ Justification</button>}
            </div>
            {isOpen && (
              <div className="ai-card ev-suggest" data-ai-suggest={c.key}>
                <span className="t-body-small">{a.en}</span>
                <span className="ev-cites">{a.cites.map((ct) => <CiteChip key={ct.block} c={ct} onJump={jump} />)}<span className={`t-caption-medium ev-push conf-${a.confidence}`}>{a.confidence[0].toUpperCase() + a.confidence.slice(1)} confidence</span></span>
                {!ro && val !== a.score && <Btn variant="primary" className="ev-apply" onClick={() => { setScore(c.key, { score: a.score, ...(needsWhy(a.score) && !sc?.why?.trim() ? { why: a.en } : {}) }); setOpen(null); }} data-ai-apply={c.key}>Apply {a.score}</Btn>}
              </div>
            )}
            {showWhy && <TextArea rows={1} disabled={ro} value={sc?.why ?? ''} onChange={(e) => setScore(c.key, { why: e.target.value })} data-why={c.key} className={req && !sc?.why?.trim() ? 'ev-need' : ''}
              placeholder={req ? 'Justification required for this score' : 'Your justification'} />}
          </section>
        );
      })}
    </div>
  );
}

/* ── Legal inputs ──────────────────────────────────────────────────── */
const DOC_LABEL = { valid: 'Valid', expired: 'Expired', missing: 'Missing' };
function LegalInputs({ s, v, ro, set }) {
  const missing = LEGAL_CHECKS.filter((c) => s.checks?.[c.id] === 'missing');
  const fromOpening = () => set({ checks: Object.fromEntries(LEGAL_CHECKS.map((c) => [c.id, v.docs[c.doc] === 'valid' ? 'pass' : 'missing'])) });
  return (
    <div className="stack-sm" data-legal-inputs>
      <section className="ev-box flush">
        <div className="ev-box-head"><span className="t-body-medium">Document checklist</span>{!ro && <button type="button" className="ai-link" onClick={fromOpening} data-legal-prefill><AiSpark size={11} />Take from opening checklist</button>}</div>
        {LEGAL_CHECKS.map((c) => {
          const op = v.docs[c.doc]; const val = s.checks?.[c.id];
          return (
            <div key={c.id} className="ev-check" data-legal-check={c.id}>
              <span className={`cm-dot ${val === 'pass' ? 'valid' : val === 'missing' ? 'missing' : ''}`} />
              <span className="t-body-small cm-grow">{c.en}<span className="t-caption muted">At opening: <span className={op === 'valid' ? '' : op ? 'amber' : ''}>{op ? DOC_LABEL[op] : '—'}</span></span></span>
              <span className="cm-seg">{['pass', 'missing'].map((k) => <button key={k} type="button" disabled={ro} className={`${k === 'pass' ? 'valid' : 'missing'}${val === k ? ' on' : ''}`} aria-pressed={val === k} onClick={() => set({ checks: { ...(s.checks ?? {}), [c.id]: k } })} data-legal-set={k}>{k === 'pass' ? 'Pass' : 'Missing'}</button>)}</span>
            </div>
          );
        })}
        {missing.length > 0 && (
          <div className="ev-missing t-body-small" data-legal-missing>
            <span className="cm-grow danger">{s.returnedItems?.length ? `Returned to the Secretary: ${s.returnedItems.length} item(s)` : `${missing.length} missing — ask the Secretary to obtain them`}</span>
            {!ro && !s.returnedItems?.length && <Btn variant="secondary-sm" onClick={() => set({ returnedItems: missing.map((m) => m.id) })} data-legal-return>Return to Secretary</Btn>}
          </div>
        )}
      </section>
      <section className="ev-box">
        <span className="t-body-medium">Legal compliance</span>
        <div className="ev-two">
          {[[true, 'Compliant', 'Goes on to financial ranking'], [false, 'Not compliant', 'Excluded from ranking']].map(([k, l, d]) => (
            <button key={String(k)} type="button" disabled={ro} className={`ev-opt ${k ? 'yes' : 'no'}${s.compliant === k ? ' on' : ''}`} aria-pressed={s.compliant === k} onClick={() => set({ compliant: k, ...(k ? { reasonCode: undefined } : {}) })} data-compliant={k ? 'yes' : 'no'}>
              <span className="t-body-medium">{l}</span><span className="t-caption muted">{d}</span>
            </button>
          ))}
        </div>
        {s.compliant === false && (
          <div className="stack-sm">
            <span className="t-label">Reason code</span>
            <div className="cm-chips">{LEGAL_REASONS.map((r) => <button key={r.code} type="button" disabled={ro} className={`cm-chip t-body-small${s.reasonCode === r.code ? ' on bad' : ''}`} onClick={() => set({ reasonCode: r.code })} data-reason-code={r.code}><strong>{r.code}</strong> {r.en}</button>)}</div>
          </div>
        )}
        <TextArea rows={2} disabled={ro} value={s.comment ?? ''} onChange={(e) => set({ comment: e.target.value })} placeholder="Comment (optional)" />
      </section>
    </div>
  );
}

/* ── Finance inputs ────────────────────────────────────────────────── */
function FinInputs({ s, v, estimate, ro, set }) {
  const price = s.evalPrice ?? v.price; const varc = variance(price, estimate); const flag = isFlagged(price, estimate);
  const pos = varc == null ? 50 : Math.max(2, Math.min(98, 50 + varc * 125)); // ±40% across the track
  const src = (val, onChange, attr) => <Select disabled={ro} value={val ?? ''} onChange={(e) => onChange(e.target.value)} data-src={attr} className="ev-src"><option value="">Source…</option>{PREF_SOURCES.map((p) => <option key={p.en} value={p.en}>{p.en}</option>)}</Select>;
  return (
    <div className="stack-sm" data-fin-inputs>
      <div className="ev-kpis">
        {[['Opened price', fmtSar(v.price)], ['Estimated value', fmtSar(estimate)], ['Variance', fmtPct(varc), flag ? 'danger' : ''], ['Adjusted for ranking', fmtSar(adjusted(s, v)), 'brand-text']].map(([k, val, tone]) => <div key={k} className="ev-kpi"><span className="t-caption muted">{k}</span><span className={`t-body-medium ${tone || ''}`}>{val}</span></div>)}
      </div>
      <section className="ev-box">
        <div className="ev-row"><span className="cm-grow"><span className="t-body-medium">Evaluated price</span><span className="t-caption muted">After arithmetic corrections; defaults to the opened price.</span></span>
          <Input type="number" min={0} disabled={ro} value={s.evalPrice ?? ''} placeholder={String(v.price ?? '')} onChange={(e) => set({ evalPrice: Number(e.target.value) || undefined })} className="cm-price-input" data-eval-price /></div>
        <div data-variance={varc == null ? '' : varc.toFixed(3)}>
          <div className="ev-var"><span className="ev-var-ok" style={{ left: `${50 - VARIANCE_FLAG * 125}%`, right: `${50 - VARIANCE_FLAG * 125}%` }} /><span className="ev-var-dot" style={{ left: `calc(${pos}% - 7px)` }} /></div>
          <div className="ev-var-scale t-caption muted"><span>−40%</span><span>−20%</span><span>estimate</span><span>+20%</span><span>+40%</span></div>
        </div>
        {flag && <div className="banner warn ev-flag" data-flag><div className="banner-text"><div className="t-body-medium">{varc < 0 ? 'Abnormally low price' : 'Abnormally high price'} · {fmtPct(varc)}</div>
          <TextArea rows={2} disabled={ro} value={s.flagNote ?? ''} onChange={(e) => set({ flagNote: e.target.value })} placeholder="Comment required — why is this acceptable?" data-flag-note /></div></div>}
      </section>
      <section className="ev-box flush">
        <div className="ev-box-head"><span className="t-body-medium">Preferences</span><span className="t-caption-medium brand-text" data-pref>−{(prefPct(s) * 100).toFixed(1)}% applied</span></div>
        <div className="ev-check"><span className="cm-grow"><span className="t-body-small">Local content</span><span className="t-caption muted">Up to 10% — LC% × 10%</span></span>
          <Input type="number" min={0} max={100} disabled={ro} value={s.localContent ?? ''} placeholder="0" onChange={(e) => set({ localContent: Math.max(0, Math.min(100, Number(e.target.value) || 0)) || undefined })} className="ev-num" data-lc /><span className="t-caption muted">%</span>
          {src(s.lcSource, (x) => set({ lcSource: x || undefined }), 'lc')}</div>
        <div className="ev-check"><span className="cm-grow"><span className="t-body-small">Local SME</span><span className="t-caption muted">10% price preference</span></span>
          <label className="cm-check t-body-small"><input type="checkbox" disabled={ro} checked={!!s.sme} onChange={(e) => set({ sme: e.target.checked, ...(e.target.checked ? {} : { smeSource: undefined }) })} data-sme />Eligible</label>
          {s.sme && src(s.smeSource, (x) => set({ smeSource: x || undefined }), 'sme')}</div>
      </section>
    </div>
  );
}

/* ── Document rail ─────────────────────────────────────────────────── */
const docTone = (d) => (d.sealed ? 'sealed' : d.status === 'expired' ? 'expired' : d.status === 'missing' ? 'missing' : d.group);
function DocRail({ docs, cur, onOpen, onPage, page }) {
  const groups = [['technical', 'Technical offer'], ['certificates', 'Certificates'], ['financial', 'Financial offer'], ['etimad', 'Etimad']];
  return (
    <nav className="ev-rail" data-doc-rail aria-label="Offer documents">
      <span className="t-caption-medium muted cm-eyebrow ev-rail-head">Offer documents · {docs.filter((d) => d.pages.length).length}</span>
      {groups.map(([g, label]) => { const ds = docs.filter((d) => d.group === g); if (!ds.length) return null; return (
        <div key={g} className="ev-rail-group">
          {g !== 'technical' && <span className="t-caption-medium muted ev-rail-label">{label}</span>}
          {ds.map((d) => (
            <div key={d.id}>
              <button type="button" className={`ev-rail-doc${cur === d.id ? ' on' : ''}`} onClick={() => onOpen(d.id)} data-doc-open={d.id} aria-current={cur === d.id}>
                <span className={`ev-doc-ico ${docTone(d)}`}>{d.sealed ? '🔒' : <Icon name="icon-file" size={14} />}</span>
                <span className="cm-grow"><span className="t-body-small ev-ellipsis">{d.en}</span><span className={`t-caption ${d.status === 'expired' ? 'amber' : 'muted'}`}>{d.sealed ? 'Sealed' : d.status === 'expired' ? 'Expired' : d.status === 'missing' ? 'Not attached' : `PDF · ${d.size}`}</span></span>
              </button>
              {cur === d.id && d.pages.length > 1 && <ul className="ev-rail-pages">{d.pages.map((pg, i) => <li key={i}><button type="button" className={`t-caption${page === i ? ' on' : ''}`} onClick={() => onPage(i)}>{pg.title}</button></li>)}</ul>}
            </div>
          ))}
        </div>
      ); })}
    </nav>
  );
}

/* ── Vendor profile: existing SIDF vendor (history, active projects) or new (public web) ── */
const STATUS_TONE = { 'on-track': ['green', 'On track'], 'at-risk': ['amber', 'At risk'], delayed: ['red', 'Delayed'], completed: ['gray', 'Completed'] };
const Kpi = ({ k, v, sub }) => <div className="ev-kpi"><span className="t-caption muted">{k}</span><span className="t-body-medium">{v}</span>{sub && <span className="t-caption muted">{sub}</span>}</div>;
const ReqIcon = ({ s }) => <span className={`ev-req ${s}`} aria-label={s}>{s === 'met' ? '✓' : s === 'gap' ? '✕' : '◐'}</span>;
export function VendorProfile({ v, compact }) {
  const x = vendorIntel(v); const years = new Date().getFullYear() - x.founded;
  return (
    <div className="stack-sm" data-vendor-profile={x.kind}>
      <section className="ev-box flush">
        <div className={`ev-intel-head t-caption-medium ${x.kind}`}>{x.kind === 'existing' ? `✓ Existing SIDF vendor · since ${x.sidf.since}` : <><AiSpark size={11} /> New to SIDF · profile built from the public web</>}</div>
        <div className="ev-kpis three cm-pad">
          <Kpi k="In market" v={`${years} yrs`} sub={`since ${x.founded}`} />
          <Kpi k="Employees" v={x.employees} />
          {x.sidf ? <>
            <Kpi k="SIDF projects" v={x.sidf.projects} sub={`${x.sidf.active.length} active`} />
            <Kpi k="On time" v={`${Math.round((x.sidf.onTime / x.sidf.projects) * 100)}%`} sub={`${x.sidf.onTime}/${x.sidf.projects}`} />
            <Kpi k="Our rating" v={`${x.sidf.rating.toFixed(1)} ★`} sub={`${x.sidf.penalties} penalt${x.sidf.penalties === 1 ? 'y' : 'ies'}`} />
            <Kpi k="Spend with SIDF" v={`${(x.sidf.spend / 1e6).toFixed(1)}M`} sub="SAR" />
          </> : x.web && <>
            <Kpi k="LinkedIn" v={x.web.linkedin.followers} sub="followers" />
            <Kpi k="Headcount" v={x.web.linkedin.growth.split(' ')[0]} sub="12 months" />
            <Kpi k="HQ" v={x.hq} />
            <Kpi k="SIDF history" v="None" />
          </>}
        </div>
        <div className="ev-intel-sec"><span className="t-caption-medium muted">Saudi presence</span><span className="cm-chips">{x.presence.map((pl) => <Pill key={pl}>📍 {pl}</Pill>)}</span></div>
      </section>
      {x.sidf && (
        <section className="ev-box flush" data-sidf-projects>
          <div className="ev-box-head"><span className="t-body-medium">Current projects with SIDF</span></div>
          {x.sidf.active.map((pr) => { const [tone, label] = STATUS_TONE[pr.status]; return (
            <div key={pr.name} className="ev-proj">
              <span className="ev-row"><span className="t-body-small cm-grow">{pr.name}</span><Pill tone={tone}>{label}</Pill></span>
              <span className="ev-row"><span className={`ev-proj-bar ${pr.status}`}><span style={{ width: `${pr.progress}%` }} /></span><span className="t-caption muted">{pr.progress}% · SAR {(pr.value / 1e6).toFixed(1)}M · ends {pr.end}</span></span>
            </div>
          ); })}
          <p className="ev-note t-body-small"><strong>Last performance review:</strong> {x.sidf.lastNote.en}</p>
        </section>
      )}
      {x.web && (
        <section className="ev-box flush" data-web-intel>
          <div className="ev-box-head"><span className="t-body-medium">From the web</span><span className="t-caption muted">Collected {x.web.crawled}</span></div>
          <ul className="ev-news">{x.web.news.map((n) => <li key={n.title}><span className={`cm-dot ${n.tone === 'good' ? 'valid' : n.tone === 'bad' ? 'missing' : ''}`} /><span className="cm-grow"><span className="t-body-small">{n.title}</span><span className="t-caption muted">{n.source} · {n.date}</span></span></li>)}</ul>
          <div className="ev-intel-sec"><span className="ev-cites">{x.web.sources.map((s2) => <span key={s2.url} className="ev-cite"><Icon name="icon-file" size={11} />{s2.label}</span>)}</span>
            <span className="t-caption muted">Unverified public information — check before relying on it.</span></div>
        </section>
      )}
      {!compact && (
        <section className="ev-box">
          <span className="t-caption-medium muted">Client portfolio</span>
          <span className="cm-chips">{x.clients.map((c) => <Pill key={c}>{c}</Pill>)}</span>
          <span className="t-caption-medium muted">Certifications</span>
          <span className="cm-chips">{x.certifications.map((c) => <Pill key={c}>{c}</Pill>)}</span>
          <span className="t-caption muted">Sample data in this prototype.</span>
        </section>
      )}
    </div>
  );
}

/* ── AI insights beside the evaluation ─────────────────────────────── */
function InsightsPanel({ role, v, o, rfp, estimate, jump }) {
  const ai = vendorInsight(v, rfp);
  const peers = evalVendors(o, role);
  const bars = role === 'finance' ? peers.map((x) => ({ x, val: x.price ?? 0 })).sort((a, b) => a.val - b.val) : peers.map((x) => ({ x, val: aiWeighted(x, rfp) })).sort((a, b) => b.val - a.val);
  const max = Math.max(1, ...bars.map((b) => b.val));
  const metN = ai.requirements.filter((r) => r.status === 'met').length;
  const [sect, setSect] = useState('vendor');
  return (
    <div className="stack-sm" data-ai-insights>
      <section className="ai-card ev-fit">
        <span className="ev-row">
          <span className="ev-ring" data-ai-match={ai.match}><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15.5" fill="none" stroke="rgba(104,52,216,.15)" strokeWidth="3.5" /><circle cx="18" cy="18" r="15.5" fill="none" stroke="#6834d8" strokeWidth="3.5" strokeLinecap="round" strokeDasharray={`${(ai.match / 100) * 97.4} 97.4`} transform="rotate(-90 18 18)" /></svg><span className="t-body-medium">{ai.match}%</span></span>
          <span className="cm-grow"><span className="t-caption-medium violet">Fit · {metN} of {ai.requirements.length} requirements</span><span className="t-body-small">{ai.en}</span></span>
        </span>
        <span className="cm-chips">{ai.bestAt.map((b) => <Pill key={b.en} tone="green" data-ai-best>✓ {b.en}</Pill>)}{ai.watch.map((b) => <Pill key={b.en} tone="amber" data-ai-watch>⚠ {b.en}</Pill>)}</span>
      </section>
      <div className="ev-mini-seg">{[['vendor', 'Who they are'], ['fit', role === 'legal' ? 'Certificates' : 'Fit to request']].map(([k, l]) => <button key={k} type="button" className={`t-body-small${sect === k ? ' on' : ''}`} onClick={() => setSect(k)} data-ins-sect={k}>{l}</button>)}</div>
      {sect === 'vendor' ? <VendorProfile v={v} compact /> : <>
        <section className="ev-box flush" data-ai-reqs>
          {role === 'legal'
            ? legalInsight(v, o).map((c) => <div key={c.doc.id} className="ev-check"><ReqIcon s={c.status === 'valid' ? 'met' : c.status === 'expired' ? 'partial' : 'gap'} /><span className="cm-grow"><span className="t-body-small">{c.doc.en}</span><span className="t-caption muted">{c.status === 'missing' ? 'Not found in the offer' : c.status === 'expired' ? `Expired ${c.date} — consider L-02` : `Valid until ${c.date}`}</span></span>{c.cite && <CiteChip c={{ ...c.cite, label: 'View' }} onJump={jump} />}</div>)
            : ai.requirements.map((r) => <div key={r.en} className="ev-check" data-req={r.status}><ReqIcon s={r.status} /><span className="t-body-small cm-grow">{r.en}</span>{r.cite && <CiteChip c={{ ...r.cite, label: 'View' }} onJump={jump} />}</div>)}
        </section>
        <section className="ev-box" data-ai-peers>
          <span className="t-body-medium">{role === 'finance' ? 'Price among compliant bidders' : 'AI estimate among bidders'}</span>
          {bars.map(({ x, val }, i) => (
            <div key={x.id} className="ev-peer">
              <span className="ev-row t-caption"><span className={`cm-grow${x.id === v.id ? ' t-body-medium' : ' muted'}`}>{i + 1}. {x.name}</span><span>{role === 'finance' ? fmtSar(val) : val}</span></span>
              <span className={`ev-peer-bar${x.id === v.id ? ' me' : ''}`}><span style={{ width: `${(val / max) * 100}%` }} /></span>
            </div>
          ))}
          {role === 'finance' && estimate ? <span className="t-caption muted">Estimate {fmtSar(estimate)}</span> : null}
        </section>
      </>}
      <span className="t-caption muted">AI suggests — you score and sign.</span>
    </div>
  );
}

/* ── Evaluation workspace: documents · viewer · evaluate ───────────── */
function EvalPage({ role, vid, onClose, onNext, onSwitch, onHelp }) {
  const { task, o, rfp, setSheet, setEval, ev, log } = useEval();
  const ro0 = !!document.querySelector('.plain-fieldset:disabled');
  const vs = evalVendors(o, role);
  const idx = vs.findIndex((x) => x.id === vid); const v = vs[idx];
  const s = sheetOf(o, role, vid);
  const ro = ro0 || !!s.sig;
  const miss = v ? sheetMissing(role, s, rfp, v, task.amount ?? undefined) : [];
  const docs = useMemo(() => (v ? offerDocs(v, o) : []), [v, o]);
  const first = role === 'legal' ? 'c-cr' : role === 'finance' && o.financial?.momAt ? 'fin' : 'tech';
  const [docId, setDocId] = useState(first);
  const [page, setPage] = useState(0); const [hl, setHl] = useState(); const [nav, setNav] = useState(0);
  const [confirm, setConfirm] = useState(false);
  const [pane, setPane] = useState('evaluate');
  const go = (pg, block) => { setPage(pg); setHl(block); setNav((n) => n + 1); };
  useEffect(() => { const k = (e) => { if (e.key === 'Escape' && !confirm && !document.querySelector('.onb')) onClose(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [confirm]);
  useEffect(() => { if (!hl) return; const id = setTimeout(() => setHl(undefined), 2600); return () => clearTimeout(id); }, [hl]);
  if (!v) return null;
  const doc = docs.find((d) => d.id === docId) ?? docs[0];
  const jump = (c) => { setDocId(c.doc); setTimeout(() => go(c.page, c.block), 40); };
  const set = (x) => setSheet(role, vid, x);
  const me = ROLE_PERSON[role]();
  const doSign = () => {
    const sig = sign(me, ROLE_LABEL[role]);
    const base = role === 'finance' && s.evalPrice == null ? { evalPrice: v.price } : {};
    setEval({ sheets: { ...ev.sheets, [role]: { ...(ev.sheets[role] ?? {}), [vid]: { ...s, ...base, touched: true, sig } } }, log: log(`${v.name} signed by ${me.name} (${ROLE_LABEL[role].en})`, me.name) });
    setConfirm(false); onNext(vid);
  };
  const lastVoid = s.voids?.[s.voids.length - 1];
  const nSigned = vs.filter((x) => signed(sheetOf(o, role, x.id))).length;
  return createPortal(
    <div className="cm-register ev-page" data-eval-page={role} data-eval-vendor={vid}>
      <header className="cm-register-head">
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Back to vendors" data-eval-back><Icon name="icon-arrow-left" size={18} /></button>
        <span className="ev-head-title"><span className="t-caption muted">{ROLE_LABEL[role].en} · {task.req}</span><span className="t-body-medium">{BEC.en}</span></span>
        <span className="ev-switch" role="tablist" aria-label="Vendors" data-vendor-switch>
          {vs.map((x) => { const st = statusOf(sheetOf(o, role, x.id)); const on = x.id === vid; return (
            <button key={x.id} type="button" role="tab" aria-selected={on} className={`t-body-small${on ? ' on' : ''}`} onClick={() => !on && onSwitch(x.id)} data-switch-vendor={x.id}>
              <span className={`cm-dot ${st === 'signed' ? 'valid' : st === 'progress' ? 'prog' : ''}`} />{x.name.split(' ').slice(0, 2).join(' ')}
            </button>
          ); })}
        </span>
        <span className="ev-head-actions">
          <span className="t-caption muted">{nSigned} of {vs.length} signed</span>
          <button type="button" className="icon-btn ev-help" onClick={onHelp} title="How evaluation works" aria-label="How evaluation works" data-eval-help><Icon name="icon-info" size={18} /></button>
          {!ro && <Btn variant="secondary" onClick={() => set({})} data-save-draft>Save draft</Btn>}
          {!ro && <Btn variant="primary" disabled={miss.length > 0} onClick={() => setConfirm(true)} data-sign>{idx < vs.length - 1 ? 'Sign and next vendor' : 'Sign'}</Btn>}
          {s.sig && <Pill tone="green">🔒 Signed · read-only</Pill>}
        </span>
      </header>
      <div className="ev-grid" key={vid}>
        <DocRail docs={docs} cur={doc.id} page={page} onOpen={(id) => { setDocId(id); setPage(0); setHl(undefined); setNav((n) => n + 1); }} onPage={(n) => go(n)} />
        <Viewer doc={doc} vendor={v} page={page} hl={hl} nav={nav} onPage={(n) => go(n)} />
        <aside className="ev-side">
          <div className="ev-side-head">
            <Initials name={v.name} />
            <span className="cm-grow"><span className="t-body-medium">{v.name}</span><span className="t-caption muted">CR {v.cr} · Bidder {idx + 1} of {vs.length}</span></span>
          </div>
          <div className="ev-mini-seg ev-pane" role="tablist">{[['evaluate', 'Evaluate'], ['insights', 'AI insights']].map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={pane === k} className={`t-body-small${pane === k ? ' on' : ''}`} onClick={() => setPane(k)} data-pane={k}>{k === 'insights' && <AiSpark size={11} />}{l}</button>)}</div>
          <div className="ev-side-body">
            {pane === 'insights' ? <InsightsPanel role={role} v={v} o={o} rfp={rfp} estimate={task.amount} jump={jump} /> : <>
            {s.sig && <Stamp sig={s.sig} />}
            {lastVoid && !s.sig && <div className="banner warn t-body-small" data-voided><div className="banner-text"><strong>Your earlier signature was voided</strong> · {lastVoid.reason} · {lastVoid.by}, {riyadh(lastVoid.at)}</div></div>}
            {role === 'technical' && <TechInputs s={s} v={v} rfp={rfp} ro={ro} set={set} jump={jump} others={vs.length - 1} />}
            {role === 'legal' && <LegalInputs s={s} v={v} ro={ro} set={set} />}
            {role === 'finance' && <FinInputs s={s} v={v} estimate={task.amount} ro={ro} set={set} />}
            </>}
          </div>
          {!s.sig && <div className="ev-side-foot t-body-small" data-eval-missing>{miss.length ? <span><span className="cm-dot expired" /> <strong>Before you sign:</strong> {miss.map((m) => m.en).join(' · ')}</span> : <span className="brand-text">✓ Ready to sign</span>}</div>}
        </aside>
      </div>
      {confirm && (
        <Dialog open onClose={() => setConfirm(false)} className="sheet ev-sign" title={`Sign your evaluation of ${v.name}?`} sub="The sheet becomes read-only. Only a return or the Chairman can reopen it, and that voids the signature."
          foot={<><Btn variant="ghost" onClick={() => setConfirm(false)}>Cancel</Btn><Btn variant="primary" onClick={doSign} data-sign-ok>Sign</Btn></>}>
          <div data-sign-confirm><Stamp sig={{ by: me, role: ROLE_LABEL[role], committee: BEC, at: new Date().toISOString() }} /></div>
        </Dialog>
      )}
    </div>, document.body);
}

/* ── 21 / 24 / 25 · Vendor list on the task ────────────────────────── */
export function VendorEvalTask() {
  const { task, o, rfp, ct } = useEval();
  useCommitteeGate(ct);
  const role = roleOfStep(task.type);
  const vs = evalVendors(o, role);
  const out = o.vendors.filter((v) => !vs.some((x) => x.id === v.id));
  const [gate, setGate] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [help, setHelp] = useState(false);
  const begin = (vid) => { if (verified.has(task.id)) setOpenId(vid); else setGate({ stage: introSeen(role) ? 'otp' : 'intro', vid }); };
  const n = vs.filter((v) => signed(sheetOf(o, role, v.id))).length;
  const nextUnsigned = (from) => { const i = vs.findIndex((x) => x.id === from); return [...vs.slice(i + 1), ...vs.slice(0, i + 1)].find((x) => x.id !== from && !signed(sheetOf(o, role, x.id)))?.id; };
  const ro = !!document.querySelector('.plain-fieldset:disabled');
  const metric = (v) => {
    const s = sheetOf(o, role, v.id);
    if (role === 'technical') { const x = techTotal(s, rfp); return s.scores && Object.keys(s.scores).length ? <span className={`t-body-medium ${x >= techPassing(rfp) ? 'brand-text' : 'amber'}`}>{x.toFixed(1)}</span> : null; }
    if (role === 'legal') return s.compliant == null ? null : s.compliant ? <span className="t-body-small brand-text">Compliant</span> : <span className="t-body-small danger">{s.reasonCode ?? 'Not compliant'}</span>;
    return s.touched || s.sig ? <span className="t-body-medium">{fmtSar(adjusted(s, v))}</span> : null;
  };
  const head = { technical: ['Score the technical offers', 'Score each offer against the approved criteria and weights. Open a bidder, verify with the one-time code, score, sign, then move to the next.'],
    legal: ['Check legal compliance', 'Check each technically passing offer for legal compliance. Non-compliant offers are excluded from ranking.'],
    finance: ['Evaluate prices and rank', 'Enter each compliant offer’s evaluated price and preferences. The ranking is computed once every vendor is signed.'] }[role];
  return (
    <div className="stack" data-vendor-eval={role}>
      <ReviewHeader title={head[0]} desc={head[1]} done={n} total={vs.length} noun="signed" doneLabel={`All ${vs.length} signed`}>
        <div className="row-gap">{n < vs.length && <Btn variant="primary" onClick={() => begin(nextUnsigned() ?? vs[0].id)} data-eval-start>{n ? 'Continue with next vendor' : 'Start evaluating'}</Btn>}<Btn variant="ghost" onClick={() => setHelp(true)} data-how>How it works</Btn></div>
      </ReviewHeader>
      <section className="proc-card cm-flush">
        <ul className="cm-list">
          {vs.map((v, i) => { const s = sheetOf(o, role, v.id); return (
            <li key={v.id}>
              <button type="button" className="cm-row" onClick={() => begin(v.id)} data-eval-vendor-row={v.id}>
                <span className="t-caption muted cm-num">{i + 1}</span>
                <Initials name={v.name} />
                <span className="cm-grow"><span className="t-body-medium">{v.name}</span>
                  <span className="t-caption muted">{s.sig ? `Signed ${riyadh(s.sig.at)}` : s.voids?.length ? <span className="amber">Signature voided — re-sign</span> : `CR ${v.cr}`}</span></span>
                <span className="ev-metric">{metric(v)}</span>
                <span className="ev-status"><StatusPill s={s} /></span>
                <Icon name="icon-chevron-right" size={14} />
              </button>
            </li>
          ); })}
        </ul>
        {out.length > 0 && <div className="ev-out t-caption" data-eval-out><strong>Not in scope:</strong>{out.map((v) => <span key={v.id}>{v.name} · {v.techPass === false ? 'failed technical' : 'not compliant'}</span>)}</div>}
      </section>
      {role === 'finance' && <RankingCard ro={ro} />}
      {gate?.stage === 'intro' && <Onboarding role={role} roleLabel={ROLE_LABEL[role].en} vendors={vs.length} mode="first" onClose={() => { markIntroSeen(role); setGate(null); }} onDone={() => { markIntroSeen(role); setGate({ stage: 'otp', vid: gate.vid }); }} />}
      {gate?.stage === 'otp' && <OtpDialog person={ROLE_PERSON[role]()} count={vs.length} onClose={() => setGate(null)} onOk={() => { verified.add(task.id); setOpenId(gate.vid); setGate(null); }} />}
      {help && <Onboarding role={role} roleLabel={ROLE_LABEL[role].en} vendors={vs.length} mode="info" onClose={() => setHelp(false)} onDone={() => setHelp(false)} />}
      {openId && <EvalPage key={openId} role={role} vid={openId} onHelp={() => setHelp(true)} onClose={() => setOpenId(null)} onSwitch={(to) => setOpenId(to)} onNext={(from) => setOpenId(nextUnsigned(from) ?? null)} />}
    </div>
  );
}

/* ── Ranking (finance task) ────────────────────────────────────────── */
function RankingCard({ ro }) {
  const { task, o, ev, setEval } = useEval();
  const rk = ranking(o);
  if (!rk.ready) return (
    <section className="ev-locked" data-ranking="pending">
      <span>🔒</span><span className="t-body-medium">Ranking unlocks when every vendor is signed</span><span className="t-body-small muted">Built only from signed sheets — adjusted price, lowest first.</span>
    </section>
  );
  const move = (i, d) => { const ids = rk.ordered.map((x) => x.v.id); const j = i + d; if (j < 0 || j >= ids.length) return; [ids[i], ids[j]] = [ids[j], ids[i]]; setEval({ rankOverride: { order: ids, reason: ev.rankOverride?.reason ?? '' } }); };
  return (
    <Card id="ranking" flush title={<>Financial ranking {rk.overridden && <Pill tone="amber" data-overridden>Manual order</Pill>}</>} aside={rk.overridden && !ro ? <Btn variant="ghost" onClick={() => setEval({ rankOverride: undefined })}>Reset to computed</Btn> : undefined}>
      <div data-ranking="ready">
        <table className="cm-table t-body-small">
          <thead><tr><th>#</th><th>Vendor</th><th className="num">Evaluated</th><th className="num">Preference</th><th className="num">Adjusted</th><th className="num">vs estimate</th><th /></tr></thead>
          <tbody>
            {rk.ordered.map((x, i) => (
              <tr key={x.v.id} className={i === 0 ? 'top' : ''} data-rank-row={i + 1} data-rank-vendor={x.v.id}>
                <td><span className={`ev-rank${i === 0 ? ' first' : ''}`}>{i + 1}</span></td>
                <td className="t-body-medium">{x.v.name}{isFlagged(x.s.evalPrice ?? x.v.price, task.amount) && <span className="danger"> ⚠</span>}</td>
                <td className="num">{fmtSar(x.s.evalPrice ?? x.v.price)}</td>
                <td className="num ev-pref">−{(prefPct(x.s) * 100).toFixed(1)}%</td>
                <td className="num t-body-medium">{fmtSar(x.adj)}</td>
                <td className="num muted">{fmtPct(variance(x.s.evalPrice ?? x.v.price, task.amount))}</td>
                <td className="num">{!ro && <span className="ev-move"><button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up" data-rank-up={i + 1}>↑</button><button type="button" disabled={i === rk.ordered.length - 1} onClick={() => move(i, 1)} aria-label="Move down">↓</button></span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rk.overridden && <div className="ev-override" data-override-reason><Input disabled={ro} value={ev.rankOverride?.reason ?? ''} onChange={(e) => setEval({ rankOverride: { ...ev.rankOverride, reason: e.target.value } })} placeholder="Reason for changing the computed ranking (required)" /></div>}
      </div>
    </Card>
  );
}

/* ── Return dialog (void signatures, reopen a step) ────────────────── */
function ReturnDialog({ title, vendors, onClose, onSave, pickVendors = true }) {
  const [ids, setIds] = useState(vendors.length === 1 ? [vendors[0].id] : []);
  const [reason, setReason] = useState('');
  return (
    <Dialog open onClose={onClose} className="sheet cm-dlg" title={title} sub={pickVendors ? 'Signatures on the selected sheets are voided and the reason is logged.' : 'The step reopens and the reason is logged.'}
      foot={<><Btn variant="ghost" onClick={onClose}>Cancel</Btn><Btn variant="primary" disabled={(pickVendors && !ids.length) || !reason.trim()} onClick={() => onSave(ids, reason.trim())} data-return-ok>Return</Btn></>}>
      <div className="stack-sm" data-return-dialog>
        {pickVendors && vendors.map((v) => (
          <label key={v.id} className={`cm-option${ids.includes(v.id) ? ' on' : ''}`} data-return-vendor={v.id}>
            <input type="checkbox" checked={ids.includes(v.id)} onChange={(e) => setIds(e.target.checked ? [...ids, v.id] : ids.filter((x) => x !== v.id))} /><span className="t-body-medium" style={{ marginLeft: 10 }}>{v.name}</span>
          </label>
        ))}
        <TextArea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason (required)" data-return-reason />
      </div>
    </Dialog>
  );
}

/* ── 22 · Technical report (manager signs on approval) ─────────────── */
export function TechReport() {
  const { task, request } = useTask();
  const { o, rfp, ct, voided, reopen } = useEval();
  useCommitteeGate(ct);
  const cs = techCriteria(rfp); const pass = techPassing(rfp);
  const rows = o.vendors.map((v) => ({ v, s: sheetOf(o, 'technical', v.id) })).map((x) => ({ ...x, total: techTotal(x.s, rfp) })).sort((a, b) => b.total - a.total);
  const passing = rows.filter((x) => x.total >= pass).length;
  const [ret, setRet] = useState(false);
  const allSigned = rows.every((x) => signed(x.s));
  const pdf = () => downloadPdf(`Technical report ${rfp.etimad.ref}`, { title: `Technical evaluation report · ${rfp.etimad.ref}`, sub: request.project,
    rows: rows.map((x) => [x.v.name, `${cs.map((c) => `${c.en.split(' ')[0]} ${x.s.scores?.[c.key]?.score ?? '—'}`).join(' · ')} · Total ${x.total.toFixed(1)} · ${x.total >= pass ? 'Pass' : 'Fail'}`]) });
  return (
    <div className="stack" data-tech-report>
      <ReviewHeader title="Approve the technical evaluation report" desc="Generated from the Technical member’s signed vendor sheets. Approving signs the report and fixes the shortlist for the financial opening; a return voids the affected signatures." done={0} total={0}>
        <div className="row-gap"><Btn variant="secondary" onClick={() => setRet(true)} data-report-return>Return sheets</Btn><Btn variant="ghost" icon="icon-download" onClick={pdf}>PDF</Btn></div>
      </ReviewHeader>
      <div className="cm-tiles three">{[['Bidders evaluated', rows.length], ['Pass the mark', `${passing} / ${rows.length}`], ['Passing mark', `${pass}%`]].map(([k, v]) => <div key={k} className="cm-tile"><span className="t-caption muted">{k}</span><span className="cm-tile-n">{v}</span></div>)}</div>
      <section className="proc-card cm-flush" data-report-matrix>
        <div className="proc-card-head"><span><span className="t-caption-medium muted cm-eyebrow">Technical evaluation report</span><h3 className="t-title" style={{ margin: 0 }}>{request.project} · {rfp.etimad.ref}</h3></span></div>
        <table className="cm-table t-body-small">
          <thead><tr><th>Vendor</th>{cs.map((c) => <th key={c.key} className="ev-c" title={c.en}>{c.en.split(/[ &]/)[0]}<span className="muted"> {c.weight}%</span></th>)}<th className="ev-c">Total</th><th className="ev-c">Result</th><th>Signature</th></tr></thead>
          <tbody>
            {rows.map((x) => (
              <tr key={x.v.id} data-report-row={x.v.id}>
                <td className="t-body-medium">{x.v.name}</td>
                {cs.map((c) => { const sc = x.s.scores?.[c.key]?.score; return <td key={c.key} className="ev-c" title={x.s.scores?.[c.key]?.why}><span className={`ev-cell ${sc == null ? 'none' : sc >= 80 ? 'hi' : sc >= 60 ? 'mid' : 'lo'}`}>{sc ?? '—'}</span></td>; })}
                <td className="ev-c t-body-medium">{x.total.toFixed(1)}</td>
                <td className="ev-c">{x.total >= pass ? <Pill tone="green">Pass</Pill> : <Pill tone="red">Fail</Pill>}</td>
                <td>{x.s.sig ? <Stamp sig={x.s.sig} compact /> : <Pill tone="amber">Voided — awaiting re-sign</Pill>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="ev-foot t-caption muted">{o.eval?.techReport?.sig ? <Stamp sig={o.eval.techReport.sig} compact /> : allSigned ? `You sign the report on approval · ${TECH_MANAGER.name}` : 'Approval waits for every sheet to be signed again'}</div>
      </section>
      {ret && <ReturnDialog title="Return sheets to the Technical member" vendors={o.vendors.filter((v) => signed(sheetOf(o, 'technical', v.id)))} onClose={() => setRet(false)}
        onSave={(ids, reason) => { reopen(21, voided('technical', ids, reason, TECH_MANAGER.name)); setRet(false); }} />}
    </div>
  );
}

/* ── 26 · Procurement verification ─────────────────────────────────── */
export function ProcVerify() {
  const { o, rfp, ev, set, ct, voided, reopen } = useEval();
  useCommitteeGate(ct);
  const [ret, setRet] = useState(null);
  const ro = !!document.querySelector('.plain-fieldset:disabled');
  const rows = o.vendors.map((v) => ({ v, r: verifyRow(o, rfp, v) }));
  const cell = (ok, applies, body) => (!applies ? <span className="muted">—</span> : <span className="ev-cellok">{ok ? <Icon name="icon-check" size={14} /> : <Icon name="icon-warn-amber" size={14} />}{body}</span>);
  const done = rows.filter((x) => ev.verified?.[x.v.id]).length;
  const me = becPerson('procurement');
  return (
    <div className="stack" data-proc-verify>
      <ReviewHeader title="Verify the evaluation before selection" desc="What each step produced, per vendor. Tick a vendor once its legal, technical and financial results are complete; return a step if something is missing." done={done} total={rows.length} noun="vendors verified" doneLabel="Every vendor verified">
        <div className="row-gap"><Btn variant="secondary" onClick={() => setRet('legal')} data-return-legal>Return to Legal</Btn><Btn variant="ghost" onClick={() => setRet('technical')} data-return-tech>Return to Technical</Btn></div>
      </ReviewHeader>
      <div className="cm-table-wrap">
        <table className="cm-table t-body-small">
          <thead><tr><th>Vendor</th><th>Technical</th><th>Legal</th><th>Financial</th><th className="num">Verified</th></tr></thead>
          <tbody>
            {rows.map(({ v, r }) => (
              <tr key={v.id} data-verify-vendor={v.id} className={!r.ok ? 'warn' : ''}>
                <td><div className="t-body-medium">{v.name}</div><div className="t-caption muted">CR {v.cr}</div></td>
                <td>{cell(r.items[0].ok, true, `${r.score.toFixed(1)} · ${r.pass ? 'pass' : 'fail'}`)}</td>
                <td>{cell(r.items[1].ok, r.items[1].applies, r.legal.compliant === false ? <span className="danger">{r.legal.reasonCode}</span> : 'compliant')}</td>
                <td>{cell(r.items[2].ok, r.items[2].applies, `${r.rank ? `#${r.rank} ` : ''}${fmtSar(adjusted(r.fin, v))}`)}</td>
                <td className="num"><input type="checkbox" className="ev-tick" disabled={ro || !r.ok} checked={!!ev.verified?.[v.id]} onChange={(e) => { const on = e.target.checked; set((c) => ({ eval: { ...(c.eval ?? { sheets: {} }), verified: { ...(c.eval?.verified ?? {}), [v.id]: on } } })); }} data-verify-tick={v.id} aria-label={`Verify ${v.name}`} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {ret && <ReturnDialog title={ret === 'legal' ? 'Return to the Legal member' : 'Return to the Technical member'} vendors={evalVendors(o, ret).filter((v) => signed(sheetOf(o, ret, v.id)))} onClose={() => setRet(null)}
        onSave={(ids, reason) => { reopen(ret === 'legal' ? 24 : 21, voided(ret, ids, reason, me.name)); setRet(null); }} />}
    </div>
  );
}

/* ── Vendor dossier (slide-over) — everything the committee produced for one bidder ── */
function VendorDossier({ v, rank, onClose, onSelect, selected }) {
  const { task, o, rfp } = useEval();
  const [tab, setTab] = useState('overview');
  const docs = useMemo(() => offerDocs(v, o), [v, o]);
  const [docId, setDocId] = useState(null); const [nav, setNav] = useState(0); const [page, setPage] = useState(0);
  const tech = sheetOf(o, 'technical', v.id), legal = sheetOf(o, 'legal', v.id), fin = sheetOf(o, 'finance', v.id);
  const cs = techCriteria(rfp); const ai = vendorInsight(v, rfp);
  const price = fin.evalPrice ?? v.price;
  useEffect(() => { const k = (e) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);
  const Signed = ({ s }) => (s.sig ? <Stamp sig={s.sig} /> : <p className="t-caption muted">Not signed</p>);
  const doc = docs.find((d) => d.id === docId);
  const finTable = docs.find((d) => d.id === 'fin')?.pages[0]?.blocks.find((b) => b.kind === 'table');
  return createPortal(
    <div className="ev-scrim" onClick={onClose}>
      <aside className="ev-dossier" onClick={(e) => e.stopPropagation()} data-dossier={v.id} role="dialog" aria-label={v.name}>
        <header className="ev-dossier-head">
          <div className="ev-row">
            <Initials name={v.name} />
            <span className="cm-grow"><span className="ev-row"><span className="t-heading">{v.name}</span>{rank && <Pill tone={rank === 1 ? 'violet' : 'gray'}>Rank #{rank}</Pill>}{vendorIntel(v).kind === 'existing' ? <Pill tone="green">Existing SIDF vendor</Pill> : <Pill tone="amber">New to SIDF</Pill>}</span><span className="t-caption muted">CR {v.cr}{v.bidNo ? ` · ${v.bidNo}` : ''}</span></span>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="icon-x" size={18} /></button>
          </div>
          <div className="ev-kpis four">{[['Technical', techTotal(tech, rfp).toFixed(1)], ['Legal', legal.compliant === false ? 'Not compliant' : legal.sig ? 'Compliant' : '—'], ['Evaluated price', fmtSar(price)], ['AI fit', `${ai.match}%`]].map(([k, val]) => <div key={k} className="ev-kpi"><span className="t-caption muted">{k}</span><span className="t-body-medium">{val}</span></div>)}</div>
          <nav className="ev-tabs" role="tablist">{[['overview', 'Overview'], ['technical', 'Technical'], ['legal', 'Legal'], ['financial', 'Financial'], ['documents', 'Documents']].map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={tab === k} className={`t-body-small${tab === k ? ' on' : ''}`} onClick={() => setTab(k)} data-dossier-tab={k}>{l}</button>)}</nav>
        </header>
        <div className="ev-dossier-body" key={tab}>
          {tab === 'overview' && <>
            <section className="ai-card"><span className="ai-tag t-caption-medium"><AiSpark size={11} />AI summary</span><span className="t-body-small">{ai.en}</span>
              <span className="cm-chips">{ai.bestAt.map((b) => <Pill key={b.en} tone="green">✓ {b.en}</Pill>)}{ai.watch.map((b) => <Pill key={b.en} tone="amber">⚠ {b.en}</Pill>)}</span></section>
            <VendorProfile v={v} />
          </>}
          {tab === 'technical' && <>
            {cs.map((c) => { const sc = tech.scores?.[c.key]; const a = ai.criteria[c.key]; return (
              <section key={c.key} className="ev-box" data-dossier-crit={c.key}>
                <div className="ev-row"><span className="t-body-medium cm-grow">{c.en} <span className="muted t-body">· {c.weight}%</span></span><span className="t-heading">{sc?.score ?? '—'}</span></div>
                <span className="ev-range static"><span className="ev-range-fill" style={{ width: `${sc?.score ?? 0}%` }} /><span className="ev-range-ai" style={{ left: `${a.score}%` }} title={`AI ${a.score}`} /></span>
                {sc?.why && <span className="t-body-small">“{sc.why}”</span>}
                <span className="t-caption violet"><AiSpark size={10} /> AI suggested {a.score}</span>
              </section>
            ); })}
            <Signed s={tech} />
          </>}
          {tab === 'legal' && <>
            <section className="ev-box flush">{LEGAL_CHECKS.map((c) => { const val = legal.checks?.[c.id]; return <div key={c.id} className="ev-check"><span className={`cm-dot ${val === 'pass' ? 'valid' : val === 'missing' ? 'missing' : ''}`} /><span className="t-body-small cm-grow">{c.en}</span><span className="t-caption muted">{val === 'pass' ? 'Pass' : val === 'missing' ? 'Missing' : '—'}</span></div>; })}
              <div className="ev-check t-body-small">{legal.compliant === false ? <span className="danger">✕ Not compliant · {legal.reasonCode}</span> : legal.compliant ? <span className="brand-text">✓ Compliant</span> : <span className="muted">Not checked yet</span>}{legal.comment && <span className="muted">· {legal.comment}</span>}</div></section>
            <Signed s={legal} />
          </>}
          {tab === 'financial' && <>
            <div className="ev-kpis">{[['Opened price', fmtSar(v.price)], ['Evaluated price', fmtSar(price)], ['Preference', `−${(prefPct(fin) * 100).toFixed(1)}%`], ['Adjusted for ranking', fmtSar(adjusted(fin, v))], ['vs estimate', fmtPct(variance(price, task.amount))], ['Local content', fin.localContent ? `${fin.localContent}% · ${fin.lcSource ?? ''}` : '—']].map(([k, val]) => <div key={k} className="ev-kpi"><span className="t-caption muted">{k}</span><span className="t-body-medium">{val}</span></div>)}</div>
            {finTable && <section className="ev-box"><span className="t-body-medium">Price schedule</span><table className="cm-table t-body-small"><tbody>{finTable.rows.map((r, i) => <tr key={i} className={i === 0 ? 'muted' : ''}><td>{r[0]}</td><td className="num">{r[1]}</td></tr>)}</tbody></table></section>}
            <Signed s={fin} />
          </>}
          {tab === 'documents' && <>
            <section className="ev-box flush">{docs.map((d) => (
              <button key={d.id} type="button" disabled={!d.pages.length} className={`ev-rail-doc wide${docId === d.id ? ' on' : ''}`} onClick={() => { setDocId(d.id); setPage(0); setNav((n) => n + 1); }} data-dossier-doc={d.id}>
                <span className={`ev-doc-ico ${docTone(d)}`}>{d.sealed ? '🔒' : <Icon name="icon-file" size={14} />}</span>
                <span className="cm-grow"><span className="t-body-small">{d.en}</span><span className="t-caption muted">{d.sealed ? 'Sealed' : d.status === 'expired' ? 'Expired' : d.status === 'missing' ? 'Not attached' : `PDF · ${d.size}`}</span></span>
              </button>
            ))}</section>
            {doc && <div className="ev-dossier-viewer"><Viewer doc={doc} vendor={v} page={page} nav={nav} onPage={(n) => { setPage(n); setNav((x) => x + 1); }} /></div>}
          </>}
        </div>
        {onSelect !== undefined && <footer className="ev-dossier-foot">
          <Btn variant="ghost" onClick={onClose}>Close</Btn>
          {selected ? <Pill tone="blue">✓ Selected</Pill> : onSelect && <Btn variant="primary" onClick={onSelect} data-select-vendor={v.id}>Select this vendor</Btn>}
        </footer>}
      </aside>
    </div>, document.body);
}

/* ── 27 · BEC Chairman selects the vendor ──────────────────────────── */
export function BecSelect() {
  const { task, o, rfp, ev, setEval, ct, reopen } = useEval();
  useCommitteeGate(ct);
  const ro = !!document.querySelector('.plain-fieldset:disabled');
  const rk = ranking(o);
  const sel = ev.selection?.vendor;
  const [ret, setRet] = useState(false);
  const [dossier, setDossier] = useState(null);
  const pick = rk.ordered.find((x) => x.v.id === sel);
  const save = pick && task.amount ? task.amount - (pick.s.evalPrice ?? pick.v.price ?? 0) : undefined;
  const excluded = o.vendors.filter((v) => !rk.ordered.some((x) => x.v.id === v.id));
  return (
    <div className="stack" data-bec-select>
      <ReviewHeader title="Select the vendor" desc="Ranked from the members’ signed sheets. Open a vendor to see everything the committee produced, then select with a reason. The ranked list goes to Qualification." done={0} total={0}>
        <div><Btn variant="secondary" onClick={() => setRet(true)} data-return-proc>Return to Procurement</Btn></div>
      </ReviewHeader>
      <div className="cm-table-wrap" data-shortlist>
        <table className="cm-table t-body-small">
          <thead><tr><th>#</th><th>Vendor</th><th className="ev-c">Technical</th><th className="ev-c">AI fit</th><th className="num">Adjusted price</th><th className="num">vs estimate</th><th /></tr></thead>
          <tbody>
            {rk.ordered.map((x, i) => { const on = sel === x.v.id; return (
              <tr key={x.v.id} className={`click${on ? ' sel' : ''}`} onClick={() => setDossier(x.v.id)} data-dossier-open={x.v.id}>
                <td><span className={`ev-rank${i === 0 ? ' first' : ''}`}>{i + 1}</span></td>
                <td><span className="ev-row"><span className="t-body-medium">{x.v.name}</span>{i === 0 && <Pill tone="violet" data-top-ranked>Top ranked</Pill>}{on && <Pill tone="blue" data-selected>✓ Selected</Pill>}</span>
                  <span className="t-caption muted">{(() => { const it = vendorIntel(x.v); return it.kind === 'existing' ? `SIDF vendor · ${it.sidf.projects} projects · ${it.sidf.rating.toFixed(1)}★` : 'New to SIDF'; })()}</span></td>
                <td className="ev-c t-body-medium">{techTotal(sheetOf(o, 'technical', x.v.id), rfp).toFixed(1)}</td>
                <td className="ev-c">{vendorInsight(x.v, rfp).match}%</td>
                <td className="num t-body-medium">{fmtSar(x.adj)}</td>
                <td className="num muted">{fmtPct(variance(x.s.evalPrice ?? x.v.price, task.amount))}</td>
                <td className="num"><span className="link-btn t-body-small">Details ›</span></td>
              </tr>
            ); })}
          </tbody>
        </table>
        {excluded.length > 0 && <div className="ev-out t-caption" data-excluded><strong>Not ranked:</strong>{excluded.map((v) => <button key={v.id} type="button" className="link-btn t-caption" onClick={() => setDossier(v.id)}>{v.name}</button>)}</div>}
      </div>
      <Card id="selection" title="Selection reason" aside={pick && save != null ? <Pill tone={save >= 0 ? 'green' : 'amber'}>{save >= 0 ? `Saves ${fmtSar(save)} vs estimate` : `${fmtSar(-save)} above estimate`}</Pill> : undefined}>
        <div data-selection-reason className="stack-sm">
          {!pick && <span className="t-body-small muted">Open a vendor and choose “Select this vendor”.</span>}
          {pick && rk.ordered[0].v.id !== pick.v.id && <span className="t-body-small amber">⚠ You selected a vendor other than the top ranked — explain why.</span>}
          <TextArea rows={3} value={ev.selection?.reason ?? ''} onChange={(e) => setEval({ selection: { ...(ev.selection ?? {}), reason: e.target.value } })} placeholder="Recorded on the evaluation MoM and sent to Qualification" data-selection-text />
        </div>
      </Card>
      {dossier && <VendorDossier v={o.vendors.find((x) => x.id === dossier)} rank={rk.ordered.findIndex((x) => x.v.id === dossier) + 1 || undefined} selected={sel === dossier} onClose={() => setDossier(null)}
        onSelect={!ro && rk.ordered.some((x) => x.v.id === dossier) ? () => { setEval({ selection: { ...(ev.selection ?? {}), vendor: dossier } }); setDossier(null); } : null} />}
      {ret && <ReturnDialog title="Return to the Procurement member" vendors={[]} pickVendors={false} onClose={() => setRet(false)}
        onSave={() => { reopen(26, { ...o, eval: { ...ev, verified: {} } }); setRet(false); }} />}
    </div>
  );
}

/** Committee tab: BEC members and every signature on the case. */
export function EvalSignatures({ o }) {
  const ev = o.eval; const name = (id) => o.vendors.find((v) => v.id === id)?.name ?? id;
  const sigs = [];
  for (const role of ['technical', 'legal', 'finance']) for (const [vid, s] of Object.entries(ev?.sheets?.[role] ?? {})) if (s.sig) sigs.push({ key: `${role}-${vid}`, vendor: name(vid), sig: s.sig });
  if (ev?.techReport?.sig) sigs.push({ key: 'report', vendor: 'Technical report', sig: ev.techReport.sig });
  sigs.sort((a, b) => a.sig.at.localeCompare(b.sig.at));
  if (!ev) return null;
  return (
    <Card id="signatures" flush title="Signatures" aside={<span className="t-caption muted">{sigs.length}</span>}>
      <div data-signatures={sigs.length}>
        {sigs.length ? <ul className="cm-list">{sigs.map((x) => <li key={x.key} className="cm-row t-body-small"><span className="brand-text">✎</span><span className="ev-sig-v t-body-medium">{x.vendor}</span><span className="cm-grow muted">{x.sig.by.name} · {x.sig.role.en}</span><span className="muted">{riyadh(x.sig.at)}</span></li>)}</ul>
          : <p className="t-body-small muted cm-pad" style={{ margin: 0 }}>No signatures yet.</p>}
        {!!ev.log?.length && <div className="cm-pad ev-log"><span className="t-caption-medium muted">Log</span><ul className="t-caption muted">{ev.log.slice(-6).map((l, i) => <li key={i}>{l.en} · {riyadh(l.at)}</li>)}</ul></div>}
      </div>
    </Card>
  );
}
