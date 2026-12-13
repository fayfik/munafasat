// Committee stage after Etimad publish — bid opening (design-review Epics C5–C8).
// Each task keeps its own copy of the opening in the store (useRfp(task.id)); it starts from
// what the previous committee step handed over, or from the demo seed.
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTask, ReviewHeader } from '../components/ReviewKit.jsx';
import { Icon, Btn, Avatar } from '../components/ui.jsx';
import { Input, Select, TextArea, Dialog } from '../components/FormKit.jsx';
import { useStore } from '../state/store.jsx';
import { useRfp } from '../lib/procRules.js';
import { downloadPdf } from '../lib/pdf.js';
import {
  ALTERNATES, REPLACE_REASONS, suggestedVendor, specialDp, SEAT_LABEL, COMMITTEE_LABEL, DOC_ITEMS, DOC_STATUS, ETIMAD_BIDDERS,
  envelopeOf, priceSealed, etimadSession, vendorFrom, members, attending, seatOf, vendorDocs, vendorReady, committeeNeeds, fmtSar,
} from '../committee/committee.js';
import { offerDocs, offerFiles, classified } from '../committee/offerDocs.js';
import { ctask, openingFor, isDp, DP_BIDDERS, filedBySecretary } from '../committee/seed.js';
import { CaseStory } from './CaseStory.jsx';

const now = () => new Date().toISOString();
const fmtDate = (iso) => (iso ? new Date(iso.length === 10 ? `${iso}T12:00:00` : iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—');
const fmtDT = (iso) => (iso ? new Date(iso).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false }) : '—');
const initials = (n = '') => n.split(' ').map((w) => w.replace(/^Al-/, '')[0]).join('').slice(0, 2);

/** The opening this task works on, and setters that keep it in the store. */
const LATEST = {};
export function useOpening() {
  const { task, request } = useTask();
  const { state } = useStore();
  const [rfp, setRfp] = useRfp(task.id);
  const o = openingFor(task, state);
  LATEST[task.id] = o;
  // Quick successive edits build on the latest write, not on this render's copy.
  const cur = () => LATEST[task.id] ?? o;
  const set = (p) => { const next = { ...cur(), ...(typeof p === 'function' ? p(cur()) : p) }; LATEST[task.id] = next; setRfp({ opening: next }); };
  const setVendor = (id, p) => set((c) => ({ vendors: c.vendors.map((v) => (v.id === id ? { ...v, ...p } : v)) }));
  const setSeat = (role, p) => set((c) => ({ seats: c.seats.map((s) => (s.role === role ? { ...s, ...p } : s)) }));
  const ct = ctask(task, request, o);
  return { o, set, cur, setVendor, setSeat, rfp: ct.rfp, ct };
}

/** Gate the task's action on design-review's committee rules. */
export function useCommitteeGate(ct) {
  const { task, setGates } = useTask();
  const needs = committeeNeeds(ct);
  const msg = needs.missing[0]?.en;
  useEffect(() => { setGates({ [task.actions[0].id]: msg ? `${msg}.` : true }); }, [msg]);
  return needs;
}

/* ── small parts ───────────────────────────────────────────────────── */
export function Card({ title, aside, children, id, flush }) {
  return (
    <section className={`proc-card${flush ? ' cm-flush' : ''}`} data-card={id}>
      {title && <div className="proc-card-head"><h3 className="t-title" style={{ margin: 0 }}>{title}</h3>{aside}</div>}
      {children}
    </section>
  );
}
export const Pill = ({ tone = 'gray', children, ...rest }) => <span className={`cm-pill t-caption-medium ${tone}`} {...rest}>{children}</span>;
export const Bar = ({ done, total }) => (
  <span className="cm-bar"><span className="cm-bar-track"><span style={{ width: `${Math.round((done / Math.max(1, total)) * 100)}%` }} /></span><span className="t-caption muted">{done}/{total}</span></span>
);
export const Person = ({ p, sub }) => (
  <span className="cm-person"><Avatar person={{ initials: initials(p.name) }} size={28} /><span className="cm-person-text"><span className="t-body-medium">{p.name}</span>{sub && <span className="t-caption muted">{sub}</span>}</span></span>
);
const Field = ({ k, children }) => <label className="cm-field"><span className="t-caption muted">{k}</span>{children}</label>;
const Tiles = ({ items }) => (
  <div className="cm-tiles">{items.map(([k, v, tone]) => <div key={k} className="cm-tile"><span className="t-caption muted">{k}</span><span className={`cm-tile-n ${tone || ''}`}>{v}</span></div>)}</div>
);
function Steps({ steps, at }) {
  return (
    <ul className="cm-steps">{steps.map((s, i) => (
      <li key={s} className={`t-body-small ${i < at ? 'done' : i === at ? 'now' : ''}`}>
        <span className="cm-step-dot">{i < at ? <Icon name="icon-check-white" size={10} /> : null}</span>{s}
      </li>
    ))}</ul>
  );
}
function useStepper(n, ms, onDone) {
  const [at, setAt] = useState(-1);
  useEffect(() => { if (at < 0) return; if (at >= n) { onDone(); setAt(-1); return; } const id = setTimeout(() => setAt(at + 1), ms); return () => clearTimeout(id); }, [at]);
  return { at, running: at >= 0 && at < n, start: () => setAt(0) };
}
const vendorStatus = (v, o, r) => {
  const d = vendorDocs(v);
  if (v.files?.some((f) => !f.confirmed)) return <Pill tone="amber">To review</Pill>;
  if (vendorReady(v, o, r)) return d.issues ? <Pill tone="amber">{d.issues} issue{d.issues > 1 ? 's' : ''}</Pill> : <Pill tone="green">Checked</Pill>;
  return d.set ? <Pill tone="blue">In progress</Pill> : <Pill>Not started</Pill>;
};

/* ── 16 · Raise bid opening form ───────────────────────────────────── */
export function RaiseOpening() {
  const { task } = useTask();
  const { o, set, setVendor, rfp, ct } = useOpening();
  const needs = useCommitteeGate(ct);
  const dp = isDp(task);
  const [open, setOpen] = useState(null);
  // Prototype only: fill the sample bids so later steps can be tried without typing them all.
  const sample = () => set(dp ? { source: { kind: 'manual', at: now(), sample: true }, vendors: DP_BIDDERS.map(vendorFrom) }
    : { ...etimadSession(), source: { kind: 'manual', at: now(), sample: true }, vendors: ETIMAD_BIDDERS.map(vendorFrom) });
  const start = () => { set({ source: { kind: 'manual', at: now() }, vendors: [{ id: 'v1', name: '', cr: '', docs: {} }] }); setOpen('v1'); };
  const add = () => { const id = `v${Date.now()}`; set({ vendors: [...o.vendors, { id, name: '', cr: '', docs: {} }] }); setOpen(id); };
  const bonds = o.vendors.reduce((a, v) => a + (v.bond?.amount ?? 0), 0);
  const short = o.vendors.filter((v) => v.validityDays && v.validityDays < 90);
  return (
    <div className="stack" data-raise-opening>
      <ReviewHeader title={dp ? 'Raise the offers to the DP committee' : 'Raise the bid opening form'} desc={dp ? 'Offers have closed in Etimad. Enter each bidder from Etimad’s offers report, attach the report for reference, then send the case to the DP Evaluation Committee.' : 'Bidding has closed in Etimad. Enter the session and each bidder with their bid bond from Etimad’s opening report, attach the report for reference, then send the case to the committee.'} done={needs.done} total={needs.total} noun="ready" doneLabel="Ready to send" />
      {!o.source && (
        <div className="cm-start">
          <button type="button" className="cm-drop wide" data-source-opt="manual" onClick={start}>
            <Icon name="icon-plus-ink" size={22} />
            <span className="cm-grow"><span className="t-body-medium">Enter the {dp ? 'offers' : 'bids'} from Etimad</span>
              <span className="t-body-small muted">Open Etimad’s {dp ? 'offers' : 'opening'} report beside this page and add each bidder: company, CR, bid number, submission time, offer validity and bid bond.</span></span>
          </button>
          <button type="button" className="link-btn t-caption proto-link" onClick={sample} data-upload-etimad>Prototype only: fill the sample bids</button>
        </div>
      )}
      {o.source && (
        <>
          <Card id="session" title="Opening session" aside={<span className="row-gap" style={{ gap: 8 }}>{o.source.reportFile
                ? <span className="cm-file t-caption" data-etimad-file><Icon name="icon-file" size={12} />{o.source.reportFile}<button type="button" className="link-btn t-caption" onClick={() => set((c) => ({ source: { ...c.source, reportFile: undefined } }))}>Remove</button></span>
                : <label className="btn btn-secondary-sm"><Icon name="icon-upload" size={16} />Attach Etimad report<input type="file" hidden accept=".pdf,.xlsx,.xls" onChange={(e) => { const fl = e.target.files?.[0]; if (fl) set((c) => ({ source: { ...c.source, reportFile: fl.name } })); e.target.value = ''; }} /></label>}
              <Pill>Entered by hand</Pill></span>}>
            <div className="cm-grid4">
              <Field k="Etimad reference"><span className="t-body-medium">{rfp.etimad.ref}</span></Field>
              <Field k="Bid closing"><span className="t-body-medium">{fmtDate(rfp.etimad.closingDate)}</span></Field>
              <Field k="Opening date"><Input type="date" value={o.openingDate ?? ''} onChange={(e) => set({ openingDate: e.target.value })} data-opening-date /></Field>
              <Field k="Opening time"><Input type="time" value={o.openingTime ?? ''} onChange={(e) => set({ openingTime: e.target.value })} /></Field>
              <Field k="Envelopes"><span className="t-body-medium">{envelopeOf(rfp) === 'two' ? 'Two — prices sealed' : 'One'}</span></Field>
              <Field k="Mode"><Select value={o.mode ?? 'etimad'} onChange={(e) => set({ mode: e.target.value })}><option value="etimad">Etimad (electronic)</option><option value="in-person">In person</option></Select></Field>
              <Field k="Committee order no."><Input value={o.formationNo ?? ''} onChange={(e) => set({ formationNo: e.target.value })} placeholder="CF-2026-…" /></Field>
              <Field k="Order date"><Input type="date" value={o.formationDate ?? ''} onChange={(e) => set({ formationDate: e.target.value })} /></Field>
            </div>
          </Card>
          <Tiles items={[['Bids received', o.vendors.length], ['Withdrawn', o.withdrawn?.length ?? 0], ['Bid bonds', bonds ? `SAR ${(bonds / 1000).toFixed(0)}K` : '—'], ['Short validity', short.length, short.length ? 'amber' : '']]} />
          {short.length > 0 && <div className="banner warn t-body-small" data-raise-insight><Icon name="icon-warn-amber" size={16} /><span>{short.map((v) => v.name).join(', ')} offered {short[0].validityDays}-day validity; the request asks for 90 days. Flag it for the committee.</span></div>}
          <Card id="bidders" flush title="Bidders" aside={<button type="button" className="link-btn t-body-small" onClick={add} data-add-bidder>+ Add bidder</button>}>
            <ul className="cm-list">
              {o.vendors.map((v, i) => { const ex = open === v.id; return (
                <li key={v.id} data-bidder-row={i}>
                  <button type="button" className="cm-row" onClick={() => setOpen(ex ? null : v.id)} aria-expanded={ex}>
                    <span className="t-caption muted cm-num">{i + 1}</span>
                    <span className="cm-grow"><span className="t-body-medium">{v.name || <span className="muted">New bidder</span>}</span><span className="t-caption muted">{v.cr ? `CR ${v.cr}` : '—'}{v.bidNo ? ` · ${v.bidNo}` : ''}{v.submittedAt ? ` · ${fmtDT(v.submittedAt)}` : ''}</span></span>
                    {v.bond && <Pill>Bond {(v.bond.amount / 1000).toFixed(1)}K · {v.bond.bank.split(' ')[0]}</Pill>}
                    {v.validityDays && v.validityDays < 90 ? <Pill tone="amber">{v.validityDays}-day validity</Pill> : null}
                    <Icon name="icon-chevron-down" size={14} className={`cm-chev${ex ? ' open' : ''}`} />
                  </button>
                  {ex && (
                    <div className="cm-grid4 cm-expand">
                      <Field k="Company name"><Input value={v.name} onChange={(e) => setVendor(v.id, { name: e.target.value })} data-bidder-name /></Field>
                      <Field k="Commercial register"><Input value={v.cr} onChange={(e) => setVendor(v.id, { cr: e.target.value.replace(/\D/g, '').slice(0, 10) })} placeholder="10 digits" data-bidder-cr /></Field>
                      <Field k="Etimad bid no."><Input value={v.bidNo ?? ''} onChange={(e) => setVendor(v.id, { bidNo: e.target.value })} /></Field>
                      <Field k="Offer validity (days)"><Input type="number" value={v.validityDays ?? ''} onChange={(e) => setVendor(v.id, { validityDays: Number(e.target.value) || undefined })} /></Field>
                      <Field k="Bond bank"><Input value={v.bond?.bank ?? ''} onChange={(e) => setVendor(v.id, { bond: { amount: 0, validUntil: '', ...v.bond, bank: e.target.value } })} /></Field>
                      <Field k="Bond amount (SAR)"><Input type="number" value={v.bond?.amount ?? ''} onChange={(e) => setVendor(v.id, { bond: { bank: '', validUntil: '', ...v.bond, amount: Number(e.target.value) || 0 } })} /></Field>
                      <Field k="Bond valid until"><Input type="date" value={v.bond?.validUntil ?? ''} onChange={(e) => setVendor(v.id, { bond: { bank: '', amount: 0, ...v.bond, validUntil: e.target.value } })} /></Field>
                      <div className="cm-end"><Btn variant="ghost" icon="icon-trash" onClick={() => set({ vendors: o.vendors.filter((x) => x.id !== v.id) })}>Remove</Btn></div>
                    </div>
                  )}
                </li>
              ); })}
              {o.withdrawn?.map((w) => (
                <li key={w.cr} className="cm-row withdrawn" data-withdrawn>
                  <span className="cm-num" /><span className="cm-grow"><span className="t-body strike muted">{w.name}</span><span className="t-caption muted">CR {w.cr}</span></span>
                  <Pill>Withdrawn {fmtDT(w.at)}</Pill>
                </li>
              ))}
            </ul>
          </Card>
        </>
      )}
    </div>
  );
}

/* ── 17 · Confirm the committee ────────────────────────────────────── */
function ReplaceDialog({ seat, onClose, onSave }) {
  const pool = ALTERNATES[seat.role] ?? [];
  const [pick, setPick] = useState(pool[0]?.id ?? '');
  const [reason, setReason] = useState('');
  return (
    <Dialog open onClose={onClose} className="sheet cm-dlg" title="Replace member for this case" sub={`${SEAT_LABEL[seat.role].en} seat · the annual roster stays as it is.`}
      foot={<><Btn variant="ghost" onClick={onClose}>Cancel</Btn><Btn variant="primary" disabled={!pick || !reason} onClick={() => onSave(pool.find((p) => p.id === pick), reason)} data-replace-save>Replace</Btn></>}>
      <div className="stack-sm" data-replace-dialog>
        <span className="t-label">Replacement</span>
        {pool.map((p) => (
          <label key={p.id} className={`cm-option${pick === p.id ? ' on' : ''}`} data-replacement={p.id}>
            <input type="radio" className="sr-only" checked={pick === p.id} onChange={() => setPick(p.id)} /><Person p={p} sub={p.dept} />
          </label>
        ))}
        <span className="t-label" style={{ marginTop: 8 }}>Reason</span>
        <div className="cm-chips">{REPLACE_REASONS.map((r) => <button key={r.en} type="button" className={`cm-chip t-body-small${reason === r.en ? ' on' : ''}`} onClick={() => setReason(r.en)} data-reason={r.en}>{r.en}</button>)}</div>
      </div>
    </Dialog>
  );
}
export function AssignCommittee() {
  const { o, set, setSeat, ct } = useOpening();
  const needs = useCommitteeGate(ct);
  const [replacing, setReplacing] = useState(null);
  return (
    <div className="stack" data-assign-committee>
      <ReviewHeader title={o.committee === 'dpec' ? 'Confirm the committee and nominate the Technical member' : 'Confirm the committee'} desc="Members come from this year’s roster. Replace a seat only for this case, with a reason; untick anyone not attending." done={attending(o).length} total={members(o).length} noun="members attending" doneLabel={`All ${members(o).length} members attending`} />
      <Card id="seats" flush title={COMMITTEE_LABEL[o.committee].en} aside={<Pill>Annual roster 2026</Pill>}>
        <ul className="cm-list">
          {o.seats.filter((s) => s.role !== 'technical').map((s) => (
            <li key={s.role} className="cm-row" data-seat={s.role}>
              <span className="t-label muted cm-role">{SEAT_LABEL[s.role].en}</span>
              <span className="cm-grow"><Person p={s.person} sub={s.replaced ? `Replacing ${s.replaced.from.name} · ${s.replaced.reason}` : undefined} /></span>
              {s.role !== 'chairman' && s.role !== 'secretary' && <label className="cm-check t-body-small"><input type="checkbox" checked={s.attending} onChange={(e) => setSeat(s.role, { attending: e.target.checked })} data-attend={s.role} />Attending</label>}
              {s.role !== 'chairman' && (ALTERNATES[s.role]?.length ?? 0) > 0 && <Btn variant="ghost" onClick={() => setReplacing(s)} data-replace={s.role}>Replace</Btn>}
            </li>
          ))}
        </ul>
      </Card>
      {o.committee === 'dpec' && (
        <Card id="technical" title="Technical member for this case" aside={seatOf(o, 'technical') ? <Pill tone="green">Nominated</Pill> : <Pill tone="amber">Required</Pill>}>
          <span className="t-body-small muted">The one seat chosen per case — the specialist who matches this request.</span>
          <div className="cm-pick3" data-technical>
            {(ALTERNATES.technical ?? []).map((p) => { const on = seatOf(o, 'technical')?.person.id === p.id; return (
              <label key={p.id} className={`cm-option${on ? ' on' : ''}`} data-tech-pick={p.id}>
                <input type="radio" className="sr-only" checked={on} onChange={() => set((c) => ({ seats: [...c.seats.filter((x) => x.role !== 'technical'), { role: 'technical', person: p, attending: true }] }))} /><Person p={p} sub={p.dept} />
              </label>
            ); })}
          </div>
        </Card>
      )}
      {needs.missing.length > 0 && <p className="t-body-small amber">{needs.missing[0].en}.</p>}
      {replacing && <ReplaceDialog seat={replacing} onClose={() => setReplacing(null)}
        onSave={(p, reason) => { setSeat(replacing.role, { person: p, replaced: { from: replacing.replaced?.from ?? replacing.person, reason }, attending: true }); setReplacing(null); }} />}
    </div>
  );
}

/* ── Document viewer (bid register, evaluation workspace) ─────────── */
export function Viewer({ doc, vendor, page, hl, nav, onPage }) {
  const box = useRef(null);
  const [zoom, setZoom] = useState(0.9);
  useEffect(() => {
    const c = box.current; if (!c) return;
    const el = hl ? c.querySelector(`[data-blk="${hl}"][data-pg="${page}"]`) : c.querySelector(`[data-page="${page}"]`);
    if (!el) return;
    c.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top - c.getBoundingClientRect().top + c.scrollTop - (hl ? c.clientHeight / 3 : 16)), behavior: 'smooth' });
  }, [nav]);
  const blk = (b, pg) => {
    const a = { 'data-blk': b.id, 'data-pg': pg, className: `cm-blk${hl === b.id ? ' hl' : ''}`, key: b.id };
    if (b.kind === 'h') return <h4 {...a}>{b.text}</h4>;
    if (b.kind === 'p') return <p {...a}>{b.text}</p>;
    if (b.kind === 'list') return <ul {...a}>{b.items.map((x) => <li key={x}>{x}</li>)}</ul>;
    if (b.kind === 'kv') return <dl {...a} data-kind="kv">{b.kv.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
    return <table {...a}><tbody>{b.rows.map((r, i) => <tr key={i} className={i === 0 ? 'th' : ''}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table>;
  };
  return (
    <div className="cm-viewer" data-viewer={doc.id}>
      <div className="cm-viewer-bar">
        <Icon name="icon-file" size={16} />
        <span className="cm-grow"><span className="t-body-medium">{doc.en}</span><span className="t-caption muted">{vendor.name}</span></span>
        {doc.pages.length > 0 && <span className="cm-viewer-tools t-body-small">
          <button type="button" disabled={page <= 0} onClick={() => onPage(page - 1)} aria-label="Previous page">‹</button>
          <span data-page-of>{page + 1} / {doc.pages.length}</span>
          <button type="button" disabled={page >= doc.pages.length - 1} onClick={() => onPage(page + 1)} aria-label="Next page">›</button>
          <span className="cm-sep" />
          <button type="button" onClick={() => setZoom(Math.max(0.8, +(zoom - 0.1).toFixed(1)))} aria-label="Zoom out">−</button>
          <span>{Math.round(zoom * 100)}%</span>
          <button type="button" onClick={() => setZoom(Math.min(1.3, +(zoom + 0.1).toFixed(1)))} aria-label="Zoom in">+</button>
          <button type="button" onClick={() => downloadPdf(`${vendor.name} - ${doc.en}`, { title: doc.en, sub: vendor.name, paras: doc.pages.flatMap((p) => p.blocks.map((b) => b.text || (b.items || b.kv?.map((x) => x.join(': ')) || b.rows?.map((r) => r.join(' | ')) || []).join('\n'))) })} aria-label="Download"><Icon name="icon-download" size={14} /></button>
        </span>}
      </div>
      <div className="cm-viewer-body" ref={box} key={doc.id}>
        {doc.sealed ? (
          <div className="cm-viewer-empty" data-viewer-sealed><span className="cm-lock">🔒</span><span className="t-body-medium">Sealed until the financial opening</span><span className="t-body-small muted">Two-envelope tender: prices are opened only for technically passing bidders.</span></div>
        ) : !doc.pages.length ? (
          <div className="cm-viewer-empty"><Icon name="icon-file" size={24} /><span className="t-body-medium">Not attached to the offer</span></div>
        ) : (
          <div className="cm-pages" style={{ width: Math.round(620 * zoom), fontSize: `${zoom}em` }}>
            {doc.pages.map((pg, i) => (
              <article key={i} data-page={i} className="cm-page" style={{ minHeight: Math.round(620 * zoom * 1.1), padding: `${Math.round(40 * zoom)}px ${Math.round(44 * zoom)}px` }}>
                <header><span>{vendor.name}</span><span>{pg.title}</span></header>
                {pg.blocks.map((b) => blk(b, i))}
                <footer>Page {i + 1} / {doc.pages.length}</footer>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Bid register (full page): bidders · checklist · document preview ── */
const ITEM_DOC = { 'tech-offer': 'tech', 'fin-offer': 'fin', bank: 'c-bank', cr: 'c-cr', zakat: 'c-zakat', gosi: 'c-gosi', chamber: 'c-chamber', saudization: 'c-saudization' };
const EXPIRES = ['bank', 'cr', 'zakat', 'gosi', 'chamber', 'saudization'];
const today = () => new Date().toISOString().slice(0, 10);
function DocRow({ item, value, file, onSet, onPick, picked, onFile, onExpiry, onRemoveFile }) {
  const needsDate = EXPIRES.includes(item.id);
  return (
    <div className={`cm-doc${picked ? ' picked' : ''}`} data-doc={item.id} onClick={onPick}>
      <div className="cm-doc-row">
        <span className={`cm-dot ${value || ''}`} />
        <span className="cm-grow t-body-medium">{item.en}{!item.required && <span className="muted t-body"> · optional</span>}</span>
        <span className="cm-seg" role="radiogroup" aria-label={item.en} onClick={(e) => e.stopPropagation()}>
          {DOC_STATUS.map((s) => <button key={s.id} type="button" role="radio" aria-checked={value === s.id} className={`t-caption-medium ${s.id}${value === s.id ? ' on' : ''}`} onClick={() => onSet(s.id)} data-doc-status={s.id}>{s.en}</button>)}
        </span>
      </div>
      <div className="cm-doc-meta t-caption" onClick={(e) => e.stopPropagation()}>
        {file ? (
          <>
            <span className="muted"><Icon name="icon-file" size={12} /> {file.name}{file.by ? ` · filed by ${file.by.split(' ')[0]}` : ''}</span>
            <button type="button" className="link-btn t-caption" onClick={onRemoveFile}>Remove</button>
          </>
        ) : (
          <label className="link-btn t-caption cm-slot-up" data-slot-upload={item.id}><Icon name="icon-upload" size={12} />Upload file<input type="file" hidden onChange={(e) => { const fl = e.target.files?.[0]; if (fl) onFile(fl); e.target.value = ''; }} /></label>
        )}
        {needsDate && file && (
          <span className="cm-expiry">Valid until <input type="date" className="finput sm" value={file.expiry || ''} onChange={(e) => onExpiry(e.target.value)} aria-label={`${item.en} expiry date`} data-expiry={item.id} />
            {file.expiry && file.expiry < today() && <span className="amber"> · expired</span>}
            {!file.expiry && <span className="amber"> · enter the expiry date</span>}</span>
        )}
        {!file && value === 'missing' && <span className="danger">Not in the offer package</span>}
      </div>
    </div>
  );
}
function BidRegister({ start, onClose }) {
  const { o, rfp, setVendor } = useOpening();
  const { task } = useTask();
  const [sel, setSel] = useState(start?.vid ?? o.vendors[0]?.id);
  const [item, setItem] = useState(start?.item ?? 'tech-offer');
  const [page, setPage] = useState(0); const [nav, setNav] = useState(1);
  const v = o.vendors.find((x) => x.id === sel) ?? o.vendors[0];
  const idx = o.vendors.findIndex((x) => x.id === v?.id);
  const sealed = priceSealed(o, rfp);
  const ready = o.vendors.filter((x) => vendorReady(x, o, rfp)).length;
  const docs = useMemo(() => (v ? offerDocs(v, o) : []), [v, o]);
  const slotFile = v?.files?.some((f) => f.item === item);
  const doc = slotFile ? docs.find((d) => d.id === ITEM_DOC[item]) : null;
  useEffect(() => { const k = (e) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);
  const pick = (id) => { setItem(id); setPage(0); setNav((n) => n + 1); };
  // Filing by hand: a file goes into its slot; the expiry date sets Valid or Expired by rule.
  const fileIn = (id, fl) => setVendor(v.id, { files: [...(v.files || []).filter((x) => x.item !== id), { id: `${v.id}-${id}-${Date.now()}`, item: id, name: fl.name, size: fl.size > 1e6 ? `${(fl.size / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(fl.size / 1e3))} KB`, confirmed: true, by: 'Hessa Al-Mutairi', at: now() }], docs: { ...v.docs, [id]: EXPIRES.includes(id) ? v.docs[id] : (v.docs[id] && v.docs[id] !== 'missing' ? v.docs[id] : 'valid') } });
  const setExpiry = (id, d) => setVendor(v.id, { files: v.files.map((x) => (x.item === id ? { ...x, expiry: d, status: d && d < today() ? 'expired' : 'valid' } : x)), docs: { ...v.docs, [id]: d ? (d < today() ? 'expired' : 'valid') : v.docs[id] } });
  const unfile = (id) => setVendor(v.id, { files: (v.files || []).filter((x) => x.item !== id), docs: { ...v.docs, [id]: undefined } });
  const review = 0;
  const ro = !!document.querySelector('.plain-fieldset:disabled');
  return createPortal(
    <div className="cm-register" data-bid-register>
      <header className="cm-register-head">
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Back to task" data-register-close><Icon name="icon-arrow-left" size={18} /></button>
        <span className="cm-grow"><span className="t-caption muted">{task.req} · {rfp.etimad.ref}</span><span className="t-title">{o.committee === 'dpec' ? 'Offer register' : 'Bid register'}</span></span>
        {sealed && <Pill tone="violet" data-sealed>Technical opening · prices sealed</Pill>}
        {o.filed && <Pill>{o.filed.files} files filed</Pill>}
        <Bar done={ready} total={o.vendors.length} />
        <Btn variant="primary" onClick={onClose} data-register-done>Done</Btn>
      </header>
      <fieldset className="cm-register-grid plain-fieldset" disabled={ro}>
        <aside className="cm-register-rail" data-register-vendors>
          <span className="t-caption-medium muted cm-rail-head">{o.vendors.length} bidders</span>
          {o.vendors.map((x, i) => { const d = vendorDocs(x); return (
            <button key={x.id} type="button" className={`cm-rail-item${x.id === v?.id ? ' on' : ''}`} onClick={() => setSel(x.id)} data-register-vendor={i} aria-current={x.id === v?.id}>
              <span className="cm-rail-top"><span className="t-body-medium">{x.name}</span>{vendorStatus(x, o, rfp)}</span>
              <Bar done={d.set} total={d.total} />
            </button>
          ); })}
        </aside>
        {v && (
          <main className="cm-register-main" key={v.id} data-register-detail={idx}>
            <div className="cm-reg-title">
              <span className="cm-grow"><span className="t-caption muted">Bidder {idx + 1} of {o.vendors.length}</span><span className="t-heading">{v.name}</span><span className="t-caption muted">CR {v.cr}{v.bidNo ? ` · ${v.bidNo}` : ''}</span></span>
              <span className="cm-price"><span className="t-caption muted">Offer price (SAR)</span>{sealed ? <span className="t-body-medium violet" data-price-sealed>🔒 Sealed</span> : <Input type="number" min={0} value={v.price ?? ''} onChange={(e) => setVendor(v.id, { price: Number(e.target.value) || undefined })} data-vendor-price />}</span>
            </div>
            {review > 0 && <div className="banner warn t-body-small"><Icon name="icon-warn-amber" size={16} />{review} file{review > 1 ? 's need' : ' needs'} your confirmation</div>}
            <section className="proc-card cm-flush">
              <div className="proc-card-head cm-pad"><h3 className="t-title" style={{ margin: 0 }}>Documents</h3>
                {!v.files && <button type="button" className="link-btn t-body-small" onClick={() => setVendor(v.id, { docs: Object.fromEntries(DOC_ITEMS.filter((d) => d.required).map((d) => [d.id, 'valid'])) })} data-all-valid>Mark required as valid</button>}</div>
              {DOC_ITEMS.map((d) => <DocRow key={d.id} item={d} value={v.docs[d.id]} file={v.files?.find((f) => f.item === d.id)} picked={item === d.id} onPick={() => pick(d.id)} onFile={(fl) => fileIn(d.id, fl)} onExpiry={(dt) => setExpiry(d.id, dt)} onRemoveFile={() => unfile(d.id)} onSet={(s) => setVendor(v.id, { docs: { ...v.docs, [d.id]: s } })} />)}
            </section>
            {o.committee === 'dpec' && (
              <section className="proc-card" data-tech-result>
                <h3 className="t-title" style={{ margin: 0 }}>Technical result</h3>
                <span className="cm-seg">{[[true, 'Pass'], [false, 'Fail']].map(([k, l]) => <button key={l} type="button" className={`${k ? 'valid' : 'missing'}${v.techPass === k ? ' on' : ''}`} aria-pressed={v.techPass === k} onClick={() => setVendor(v.id, { techPass: k })} data-tech={k ? 'pass' : 'fail'}>{l}</button>)}</span>
                <Input value={v.techNote ?? ''} onChange={(e) => setVendor(v.id, { techNote: e.target.value })} placeholder="Short justification" data-tech-note />
              </section>
            )}
            <section className="proc-card">
              <h3 className="t-title" style={{ margin: 0 }}>Note on this offer</h3>
              <TextArea rows={2} value={v.note ?? ''} onChange={(e) => setVendor(v.id, { note: e.target.value })} placeholder="Optional — anything the committee should know" />
            </section>
            <div className="cm-reg-nav">
              <Btn variant="ghost" disabled={idx <= 0} onClick={() => setSel(o.vendors[idx - 1].id)}>Previous</Btn>
              {idx < o.vendors.length - 1 ? <Btn variant="primary" onClick={() => setSel(o.vendors[idx + 1].id)} data-next-vendor>Next bidder</Btn> : <Btn variant="primary" onClick={onClose}>Back to task</Btn>}
            </div>
          </main>
        )}
        {v && (doc ? <Viewer doc={doc} vendor={v} page={page} nav={nav} onPage={(n) => { setPage(n); setNav((x) => x + 1); }} />
          : <div className="cm-viewer"><div className="cm-viewer-empty"><Icon name="icon-file" size={24} /><span className="t-body-small muted">{slotFile || !item ? 'Select a document to preview it here.' : 'No file in this slot yet — upload it from the checklist.'}</span></div></div>)}
      </fieldset>
    </div>, document.body);
}

/* ── Vendor table (record, verify, committee tab) ─────────────────── */
export function VendorTable({ o, rfp, showPrice, showTech, onOpen }) {
  return (
    <div className="cm-table-wrap" data-vendor-table>
      <table className="cm-table t-body-small">
        <thead><tr><th>Bidder</th><th>Documents</th>{showTech && <th>Technical</th>}<th className="num">Price</th><th className="num">Status</th></tr></thead>
        <tbody>
          {o.vendors.map((v, i) => { const d = vendorDocs(v); return (
            <tr key={v.id} className={onOpen ? 'click' : ''} onClick={onOpen ? () => onOpen(i) : undefined} data-vendor-row={i}>
              <td><div className="t-body-medium">{v.name}</div><div className="t-caption muted">CR {v.cr}{v.files ? ` · ${v.files.length} files` : ''}</div></td>
              <td><Bar done={d.set} total={d.total} /></td>
              {showTech && <td>{v.techPass == null ? <span className="muted">—</span> : v.techPass ? <Pill tone="green">Pass</Pill> : <Pill tone="red">Fail</Pill>}</td>}
              <td className="num">{showPrice && v.price ? fmtSar(v.price) : showPrice ? '—' : <span className="violet t-caption-medium">🔒 Sealed</span>}</td>
              <td className="num">{vendorStatus(v, o, rfp)}</td>
            </tr>
          ); })}
        </tbody>
      </table>
    </div>
  );
}

/* ── 18 · Record the bids (Secretary) ──────────────────────────────── */
export function RecordBids() {
  const { o, rfp, set, ct } = useOpening();
  useCommitteeGate(ct);
  const dp = o.committee === 'dpec';
  const [open, setOpen] = useState(null);
  const ready = o.vendors.filter((v) => vendorReady(v, o, rfp)).length;
  const sealed = priceSealed(o, rfp);
  const files = o.vendors.reduce((a, v) => a + offerFiles(v).length, 0);
  // Prototype only: file the sample packages so later steps can be tried without uploading every file.
  const sampleFile = () => { const vs = o.vendors.map((v) => filedBySecretary(classified(v), now())); set({ vendors: vs, filed: { at: now(), files: vs.reduce((a, v) => a + (v.files?.length ?? 0), 0) } }); };
  const all = o.vendors.flatMap((v) => (v.files ?? []).map((f) => ({ v, f })));
  const empty = o.vendors.flatMap((v) => DOC_ITEMS.filter((d) => d.required && !v.docs[d.id] && !(v.files ?? []).some((f) => f.item === d.id)).map((d) => ({ v, d })));
  const noDate = all.filter((x) => EXPIRES.includes(x.f.item) && !x.f.expiry);
  const expired = all.filter((x) => x.f.expiry && x.f.expiry < today());
  const missing = o.vendors.flatMap((v) => DOC_ITEMS.filter((d) => d.required && v.docs[d.id] === 'missing').map((d) => ({ v, d })));
  const label = (id) => DOC_ITEMS.find((d) => d.id === id)?.en;
  return (
    <div className="stack" data-record-bids>
      <ReviewHeader title={dp ? 'Record offers and the technical result' : 'Record the bids'} desc={dp ? 'Open the register and file each bidder’s documents into their slots, enter certificate expiry dates, then record prices and the technical result.' : 'Open the register and file each bidder’s documents from the Etimad package into their slots. Enter certificate expiry dates — expired ones are flagged — and mark anything missing.'} done={ready} total={o.vendors.length} noun="bidders checked" doneLabel={`All ${o.vendors.length} bidders checked`}>
        <div className="row-gap"><Btn variant="primary" onClick={() => setOpen({ vid: empty[0]?.v.id ?? o.vendors[0]?.id, item: empty[0]?.d.id })} data-open-register>Open register</Btn>
          {!all.length && <button type="button" className="link-btn t-caption proto-link" onClick={sampleFile} data-intake-upload>Prototype only: file the sample packages</button>}</div>
      </ReviewHeader>
      <section className="proc-card cm-filing" data-intake-result>
        <Tiles items={[['Files filed', `${all.length} of about ${files}`], ['Required slots empty', empty.length, empty.length ? 'amber' : ''], ['Expiry dates to enter', noDate.length, noDate.length ? 'amber' : ''], ['Issues', expired.length + missing.length, expired.length + missing.length ? 'danger' : '']]} />
        {(noDate.length + expired.length + missing.length) > 0 && (
          <ul className="cm-issues">
            {noDate.map(({ v, f }) => <li key={f.id + 'd'} className="t-body-small"><span className="cm-dot expired" /><span className="cm-grow"><strong>{v.name}</strong> · {label(f.item)} — enter the expiry date</span><button type="button" className="link-btn t-body-small" onClick={() => setOpen({ vid: v.id, item: f.item })} data-intake-review>Open</button></li>)}
            {expired.map(({ v, f }) => <li key={f.id + 'x'} className="t-body-small"><span className="cm-dot missing" /><span className="cm-grow"><strong>{v.name}</strong> · {label(f.item)} expired {f.expiry}</span><button type="button" className="link-btn t-body-small" onClick={() => setOpen({ vid: v.id, item: f.item })}>View</button></li>)}
            {missing.map(({ v, d }) => <li key={v.id + d.id} className="t-body-small"><span className="cm-dot missing" /><span className="cm-grow"><strong>{v.name}</strong> · {d.en} not in the package</span></li>)}
          </ul>
        )}
      </section>
      <VendorTable o={o} rfp={rfp} showPrice={!sealed} showTech={dp} onOpen={(i) => setOpen({ vid: o.vendors[i].id })} />
      {o.source?.reportFile && <p className="t-caption muted"><Icon name="icon-file" size={12} /> {o.source.reportFile} · reference</p>}
      {open && <BidRegister start={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

/* ── 19 · Members verify ───────────────────────────────────────────── */
export function VerifyOpening() {
  const { o, rfp, setSeat, ct } = useOpening();
  useCommitteeGate(ct);
  const att = attending(o);
  const done = att.filter((s) => s.approval === 'approved').length;
  return (
    <div className="stack" data-verify-opening>
      <ReviewHeader title="Verify the bid opening" desc="Each attending member declares no conflict of interest, checks the register against the Etimad report, then approves or returns it." done={done} total={att.length} noun="approved" doneLabel="Every attending member approved" />
      <Card id="members" flush title="Members">
        <ul className="cm-list">
          {att.map((s) => (
            <li key={s.role} className="cm-row" data-verify-seat={s.role}>
              <span className="cm-grow"><Person p={s.person} sub={SEAT_LABEL[s.role].en} /></span>
              {s.approval === 'approved' ? <><Pill tone="green" data-approved>Approved</Pill><button type="button" className="link-btn t-caption" onClick={() => setSeat(s.role, { approval: undefined })}>Undo</button></>
                : s.approval === 'returned' ? <><Pill tone="red">Returned</Pill><button type="button" className="link-btn t-caption" onClick={() => setSeat(s.role, { approval: undefined })}>Undo</button></>
                : (
                  <span className="cm-row-actions">
                    <label className="cm-check t-body-small"><input type="checkbox" checked={!!s.coi} onChange={(e) => setSeat(s.role, { coi: e.target.checked })} data-coi={s.role} />No conflict of interest</label>
                    <Btn variant="secondary-sm" disabled={!s.coi} onClick={() => setSeat(s.role, { approval: 'approved', approvalAt: now() })} data-member-approve={s.role}>Approve</Btn>
                    <Btn variant="ghost" onClick={() => setSeat(s.role, { approval: 'returned', approvalAt: now() })}>Return</Btn>
                  </span>
                )}
            </li>
          ))}
        </ul>
      </Card>
      <VendorTable o={o} rfp={rfp} showPrice={!priceSealed(o, rfp)} />
    </div>
  );
}

/* ── 20 · MoM & send to BEC (Chairman) ─────────────────────────────── */
export function MomPreview({ o, rfp, title, financial }) {
  const att = attending(o);
  const vendors = financial ? o.vendors.filter((v) => v.techPass) : o.vendors;
  const showPrice = financial || !priceSealed(o, rfp);
  const pdf = () => downloadPdf(`MoM ${rfp.etimad.ref}`, { title: `${financial ? 'Financial offers opening' : 'Bid opening'} · ${rfp.etimad.ref}`, sub: `${title} · ${fmtDate(o.openingDate)}`,
    rows: [...[seatOf(o, 'chairman'), seatOf(o, 'secretary'), ...att].filter(Boolean).map((s) => [SEAT_LABEL[s.role].en, s.person.name]), ...vendors.map((v) => { const d = vendorDocs(v); return [v.name, `${d.set - d.issues}/${d.total} documents${showPrice ? ` · ${fmtSar(v.price)}` : ''}`]; })],
    paras: [financial ? o.financial?.note : o.chairmanNote].filter(Boolean) });
  return (
    <section className="proc-card cm-mom" data-mom-preview>
      <div className="proc-card-head">
        <span><span className="t-caption-medium muted cm-eyebrow">Minutes of meeting · preview</span><h3 className="t-title" style={{ margin: 0 }}>{financial ? 'Financial offers opening' : 'Bid opening'} · {rfp.etimad.ref}</h3><span className="t-body-small muted">{title} · {fmtDate(o.openingDate)}</span></span>
        <Btn variant="ghost" icon="icon-download" onClick={pdf}>MoM PDF</Btn>
      </div>
      <div className="cm-mom-grid">
        <div><span className="t-label muted">Attendees</span>
          <ul className="cm-mini">{[seatOf(o, 'chairman'), seatOf(o, 'secretary'), ...att].filter(Boolean).map((s) => <li key={s.role} className="t-body-small"><span className="muted cm-role">{SEAT_LABEL[s.role].en}</span><span className="cm-grow">{s.person.name}</span>{s.approval === 'approved' && <Icon name="icon-check" size={13} />}</li>)}</ul></div>
        <div><span className="t-label muted">{vendors.length} bidders</span>
          <ul className="cm-mini">{vendors.map((v) => { const d = vendorDocs(v); return <li key={v.id} className="t-body-small"><span className="cm-grow">{v.name}</span><span className="muted">{d.set - d.issues}/{d.total}</span>{showPrice && <span className="num">{fmtSar(v.price)}</span>}</li>; })}</ul></div>
      </div>
    </section>
  );
}
export function ApproveMom() {
  const { request } = useTask();
  const { o, rfp, set, ct } = useOpening();
  const needs = useCommitteeGate(ct);
  return (
    <div className="stack" data-approve-mom>
      <ReviewHeader title="Approve the opening and send to Bid Evaluation" desc="Members have verified. Add your comments; the MoM is generated and the technical offers go to the Bid Evaluation Committee. Prices stay sealed." done={needs.done} total={needs.total} noun="ready" doneLabel="Ready to approve" />
      <MomPreview o={o} rfp={rfp} title={request.project} />
      <Card id="chairman-note" title="Chairman’s comments">
        <TextArea rows={3} value={o.chairmanNote ?? ''} onChange={(e) => set({ chairmanNote: e.target.value })} placeholder="Printed on the MoM" data-chairman-note />
      </Card>
    </div>
  );
}

/* ── 23 · Financial opening (Chairman) ─────────────────────────────── */
export function FinancialOpening() {
  const { request } = useTask();
  const { o, rfp, set, setVendor, ct } = useOpening();
  useCommitteeGate(ct);
  const pass = o.vendors.filter((v) => v.techPass); const fail = o.vendors.filter((v) => v.techPass === false);
  const done = pass.filter((v) => (v.price ?? 0) > 0).length;
  return (
    <div className="stack" data-fin-opening>
      <ReviewHeader title="Open the financial offers" desc="Bid Evaluation has shortlisted the technically passing bidders. Open only their financial offers in Etimad and record the prices; the others stay sealed." done={done} total={pass.length} noun="prices recorded" doneLabel="All prices recorded" />
      <Card id="passing" flush title="Technically passing">
        <ul className="cm-list">
          {pass.map((v) => (
            <li key={v.id} className="cm-row" data-fin-vendor={v.id}>
              <span className="cm-grow"><span className="t-body-medium">{v.name}</span><span className="t-caption muted">CR {v.cr}</span></span>
              <Pill tone="green">Passed technical</Pill>
              <Input type="number" min={0} className="cm-price-input" value={v.price ?? ''} onChange={(e) => setVendor(v.id, { price: Number(e.target.value) || undefined })} placeholder="Price (SAR)" data-fin-price />
            </li>
          ))}
          {fail.map((v) => <li key={v.id} className="cm-row muted-row" data-fin-sealed={v.id}><span className="cm-grow t-body muted">{v.name}</span><Pill>🔒 Sealed · failed technical</Pill></li>)}
        </ul>
      </Card>
      <Card id="fin-note" title="Chairman’s comments">
        <TextArea rows={2} value={o.financial?.note ?? ''} onChange={(e) => set({ financial: { ...(o.financial ?? {}), note: e.target.value } })} placeholder="Printed on the financial opening MoM" />
      </Card>
      {done === pass.length && pass.length > 0 && <MomPreview o={o} rfp={rfp} title={request.project} financial />}
    </div>
  );
}

/* ── DP · Select vendor (Chairman) ─────────────────────────────────── */
export function DpSelect() {
  const { task } = useTask();
  const { o, set, ct } = useOpening();
  useCommitteeGate(ct);
  const sug = suggestedVendor(o);
  const special = specialDp(o);
  const pick = o.dp?.selected;
  const ranked = useMemo(() => [...o.vendors].sort((a, b) => (a.techPass === false ? 1 : 0) - (b.techPass === false ? 1 : 0) || (a.price ?? 9e15) - (b.price ?? 9e15)), [o.vendors]);
  return (
    <div className="stack" data-dp-select>
      <ReviewHeader title="Select the vendor" desc="The offers are ranked by price among technically passing bidders. Confirm the suggestion, or pick another with a reason." done={0} total={0} />
      <div className={`banner ${special ? 'amber-banner' : 'brand'}`} data-dp-route={special ? 'special' : 'normal'}>
        <Icon name={special ? 'icon-warn-amber' : 'icon-check'} size={16} />
        <div className="banner-text t-body-small">{special
          ? <><strong>Special direct purchase</strong> · goes to the Qualification Committee next{o.dp?.specialWhy && <span className="muted"> · {o.dp.specialWhy.en}</span>}</>
          : <><strong>Normal direct purchase</strong> · goes straight to final approval</>}</div>
      </div>
      <Card id="offers" flush title="Offers">
        <ul className="cm-list">
          {ranked.map((v, i) => (
            <li key={v.id}>
              <label className={`cm-row${v.techPass === false ? ' muted-row' : ' cm-pickable'}${pick === v.id ? ' picked' : ''}`} data-dp-vendor={v.id}>
                <input type="radio" name={`dp-${task.id}`} className="cm-radio" disabled={v.techPass === false} checked={pick === v.id} onChange={() => set((c) => ({ dp: { ...(c.dp ?? {}), selected: v.id, at: now() } }))} />
                <span className="t-caption muted cm-num">{i + 1}</span>
                <span className="cm-grow"><span className="t-body-medium">{v.name}</span>{v.techNote && <span className="t-caption muted">{v.techNote}</span>}</span>
                {v.id === sug?.id && <Pill tone="blue" data-suggested>Lowest passing</Pill>}
                {v.techPass === false ? <Pill tone="red">Failed technical</Pill> : <Pill tone="green">Passed</Pill>}
                <span className="t-body-medium num cm-price-col">{fmtSar(v.price)}</span>
              </label>
            </li>
          ))}
        </ul>
      </Card>
      {pick && pick !== sug?.id && (
        <Card id="dp-reason" title="Why not the lowest passing offer?">
          <Input value={o.dp?.reason ?? ''} onChange={(e) => set((c) => ({ dp: { ...(c.dp ?? {}), reason: e.target.value } }))} placeholder="Required" data-dp-reason />
        </Card>
      )}
      <p className="t-body-small muted" style={{ margin: 0 }}>Estimated value: <strong>{fmtSar(ct.amount)}</strong></p>
    </div>
  );
}

/* ── Committee tab: case story, who sits, signatures, documents ────── */
export function CommitteeTab({ after }) {
  const { task } = useTask();
  const { o, rfp } = useOpening();
  const ref = task.req;
  const docs = [
    [o.committee === 'dpec' ? 'Etimad offers report' : 'Etimad opening report', o.source?.reportFile],
    ...(o.committee === 'dpec' ? [] : [
      ['Bid opening MoM', o.momAt ? `MoM_opening_${ref}.pdf` : undefined],
      ['Technical evaluation report', o.eval?.techReport?.sig ? `Technical_report_${ref}.pdf` : undefined],
      ['Financial opening MoM', o.financial?.momAt ? `MoM_financial_${ref}.pdf` : undefined],
    ]),
  ];
  const order = ['chairman', 'secretary', 'legal', 'finance', 'procurement', 'technical'];
  const seats = [...o.seats].sort((a, b) => order.indexOf(a.role) - order.indexOf(b.role));
  return (
    <div className="cm-tab-grid" data-committee-tab>
      <CaseStory />
      <div className="stack">
        <Card id="seats" flush title={COMMITTEE_LABEL[o.committee].en} aside={<Pill>Annual roster 2026</Pill>}>
          <ul className="cm-list">{seats.map((s) => (
            <li key={s.role} className="cm-row" data-committee-seat={s.role}><span className="t-label muted cm-role">{SEAT_LABEL[s.role].en}</span>
              <span className="cm-grow"><Person p={s.person} sub={s.replaced ? `Replacing ${s.replaced.from.name} · ${s.replaced.reason}` : undefined} /></span>
              {s.role === 'technical' ? <Pill tone="blue">Nominated</Pill> : !s.attending ? <Pill>Not attending</Pill> : s.approval === 'approved' ? <Pill tone="green">Approved</Pill> : s.approval === 'returned' ? <Pill tone="red">Returned</Pill> : null}</li>
          ))}</ul>
        </Card>
        {o.bec && <Card id="bec" flush title={COMMITTEE_LABEL.bec.en} aside={<Pill>Annual roster 2026</Pill>}>
          <ul className="cm-list">{o.bec.map((s) => <li key={s.role} className="cm-row" data-bec-seat={s.role}><span className="t-label muted cm-role">{s.role[0].toUpperCase() + s.role.slice(1)}</span><span className="cm-grow"><Person p={s.person} /></span>{s.role === 'technical' && <Pill tone="blue">Nominated</Pill>}</li>)}</ul>
        </Card>}
        {after?.(o)}
        <Card id="docs" flush title="Documents">
          <ul className="cm-list">{docs.map(([k, f]) => <li key={k} className="cm-row t-body-small"><Icon name="icon-file" size={14} /><span className="cm-grow">{k}</span>{f ? <span className="muted">{f}</span> : <span className="muted">Not yet</span>}</li>)}</ul>
        </Card>
        {o.vendors.length > 0 && <VendorTable o={o} rfp={rfp} showPrice={!priceSealed(o, rfp)} showTech={o.vendors.some((v) => v.techPass != null)} />}
      </div>
    </div>
  );
}
