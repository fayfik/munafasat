// Case story — the whole committee journey on every committee task: what each stage produced,
// who did it and when, with the detail one click away (design-review CaseStory).
import { useState } from 'react';
import { useStore } from '../state/store.jsx';
import { useTask } from '../components/ReviewKit.jsx';
import { Avatar } from '../components/ui.jsx';
import { BOC_ROSTER, DPEC_ROSTER, DOC_ITEMS, SEAT_LABEL, attending, fmtSar, vendorDocs } from '../committee/committee.js';
import { BEC_ROSTER, TECH_MANAGER, evalVendors, ranking, riyadh, sheetOf, signed, techCriteria, techPassing, techTotal } from '../committee/evaluation.js';
import { openingFor, ctask, stepNo } from '../committee/seed.js';

const roster = (list, role) => list.find((s) => s.role === role)?.person;
const ini = (n = '') => n.split(' ').map((w) => w.replace(/^Al-/, '')[0]).join('').slice(0, 2);
const first = (n) => n.split(' ')[0];
const Mini = ({ rows }) => (
  <table className="cs-mini t-caption"><tbody>{rows.map((r, i) => <tr key={i} className={i === 0 ? 'th' : ''}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table>
);

function stagesFor(task, rfp, o) {
  const vs = o?.vendors ?? [];
  const dp = o?.committee === 'dpec';
  const R = dp ? DPEC_ROSTER : BOC_ROSTER;
  const publish = { step: 15, en: 'Published in Etimad', role: 'Procurement officer', who: { name: 'Mohammed Al-Harbi' }, summary: <>Etimad ref <b>{rfp.etimad.ref}</b>{rfp.etimad.closingDate && <> · bids closed {rfp.etimad.closingDate}</>}</> };
  const bonds = vs.reduce((a, v) => a + (v.bond?.amount ?? 0), 0);
  const raise = { step: 16, en: dp ? 'Offers raised to the DP committee' : 'Bid opening form raised', role: 'Procurement member', who: roster(R, 'procurement'), at: o?.source?.at,
    summary: o?.source && <>{vs.length} bidders{o.withdrawn?.length ? ` · ${o.withdrawn.length} withdrawn` : ''}{bonds ? ` · bonds ${fmtSar(bonds)}` : ''} · {o.source.kind === 'upload' ? 'read from the Etimad report' : 'entered manually'}</>,
    detail: vs.length > 0 && <Mini rows={[['Bidder', 'CR', 'Bid no.', 'Bond', 'Validity'], ...vs.map((v) => [v.name, v.cr, v.bidNo ?? '—', v.bond ? `${(v.bond.amount / 1000).toFixed(1)}K` : '—', v.validityDays ? `${v.validityDays}d` : '—'])]} /> };
  const seats = o?.seats ?? [];
  const committee = { step: 17, en: 'Committee confirmed', role: 'Chairman', who: roster(R, 'chairman'), at: o?.source?.at,
    summary: o && <>{seats.length} members · {attending(o).length} attending{seats.some((s) => s.replaced) ? ` · ${seats.filter((s) => s.replaced).length} replaced for this case` : ''}</>,
    detail: <ul className="cs-list t-caption">{seats.map((s) => <li key={s.role}><span className="muted cs-role">{SEAT_LABEL[s.role].en}</span>{s.person.name}{s.replaced && <span className="amber"> · replacing {s.replaced.from.name} ({s.replaced.reason})</span>}{!s.attending && <span className="muted"> · not attending</span>}</li>)}</ul> };
  const issues = vs.flatMap((v) => DOC_ITEMS.filter((d) => v.docs[d.id] && v.docs[d.id] !== 'valid').map((d) => `${first(v.name)}: ${d.en} (${v.docs[d.id]})`));
  const record = { step: 18, en: dp ? 'Offers and technical result recorded' : 'Bids recorded', role: dp ? 'Officer & Technical member' : 'Secretary', who: roster(R, 'secretary'), at: o?.recordedAt,
    summary: o?.recordedAt && <>{o.intake ? `${o.intake.files} files sorted by AI · ` : null}{issues.length ? `${issues.length} issue${issues.length > 1 ? 's' : ''}: ${issues[0]}` : 'all documents valid'}</>,
    detail: <Mini rows={[['Bidder', 'Documents', 'Issues', ...(dp ? ['Technical'] : [])], ...vs.map((v) => { const d = vendorDocs(v); return [v.name, `${d.set}/${d.total}`, d.issues || '—', ...(dp ? [v.techPass == null ? '—' : v.techPass ? 'Pass' : 'Fail'] : [])]; })]} /> };
  if (dp) {
    const sel = vs.find((v) => v.id === o?.dp?.selected);
    return [publish, raise, committee, record, { step: 19, en: 'Vendor selected', role: 'Chairman', who: roster(R, 'chairman'), at: o?.dp?.at, summary: sel && <>{sel.name} · {fmtSar(sel.price)}{o?.dp?.reason ? ` · ${o.dp.reason}` : ''}</> }];
  }
  const att = o ? attending(o) : [];
  const verify = { step: 19, en: 'Members verified the opening', role: 'Members', at: att.map((s) => s.approvalAt).filter(Boolean).sort().pop(),
    summary: att.length > 0 && <>{att.filter((s) => s.approval === 'approved').length} of {att.length} approved · {att.every((s) => s.coi) ? 'no conflicts of interest' : 'declarations pending'}</>,
    detail: <ul className="cs-list t-caption">{att.map((s) => <li key={s.role}>{s.person.name} · {s.approval === 'approved' ? 'approved' : s.approval === 'returned' ? 'returned' : 'pending'}{s.approvalAt && <span className="muted"> · {riyadh(s.approvalAt)}</span>}</li>)}</ul> };
  const mom = { step: 20, en: 'MoM approved · sent to Bid Evaluation', role: 'Chairman', who: roster(R, 'chairman'), at: o?.momAt, summary: o?.momAt && (o.chairmanNote ? `“${o.chairmanNote}”` : 'Approved without comments') };
  const ev = o?.eval;
  const cs = techCriteria(rfp);
  const techRows = vs.map((v) => ({ v, s: sheetOf(o, 'technical', v.id) })).filter((x) => signed(x.s));
  const tech = { step: 21, en: 'Technical offers scored', role: 'Technical member', who: roster(BEC_ROSTER, 'technical'), at: techRows.map((x) => x.s.sig.at).sort().pop(),
    summary: techRows.length > 0 && techRows.map((x) => `${first(x.v.name)} ${techTotal(x.s, rfp).toFixed(0)}`).join(' · '),
    detail: techRows.length > 0 && <Mini rows={[['Bidder', ...cs.map((c) => `${c.en.split(/[ &]/)[0]} ${c.weight}%`), 'Total'], ...techRows.map((x) => [x.v.name, ...cs.map((c) => x.s.scores?.[c.key]?.score ?? '—'), <b key="t">{techTotal(x.s, rfp).toFixed(1)}</b>])]} /> };
  const pass = vs.filter((v) => techTotal(sheetOf(o, 'technical', v.id), rfp) >= techPassing(rfp));
  const report = { step: 22, en: 'Technical report approved', role: 'Technical manager', who: TECH_MANAGER, at: ev?.techReport?.sig?.at,
    summary: ev?.techReport?.sig && `${pass.length} of ${vs.length} pass the ${techPassing(rfp)} mark: ${pass.map((v) => first(v.name)).join(', ')}` };
  const fin = { step: 23, en: 'Financial offers opened', role: 'BOC Chairman', who: roster(BOC_ROSTER, 'chairman'), at: o?.financial?.momAt,
    summary: o?.financial?.momAt && vs.filter((v) => v.price).map((v) => `${first(v.name)} ${fmtSar(v.price)}`).join(' · ') };
  const legalV = evalVendors(o, 'legal');
  const legal = { step: 24, en: 'Legal compliance checked', role: 'Legal member', who: roster(BEC_ROSTER, 'legal'), at: legalV.map((v) => sheetOf(o, 'legal', v.id).sig?.at).filter(Boolean).sort().pop(),
    summary: legalV.some((v) => signed(sheetOf(o, 'legal', v.id))) && legalV.map((v) => { const s = sheetOf(o, 'legal', v.id); return `${first(v.name)} ${s.compliant === false ? `✕ ${s.reasonCode}` : s.compliant ? '✓' : '—'}`; }).join(' · ') };
  const rk = ranking(o);
  const finRank = { step: 25, en: 'Prices evaluated and ranked', role: 'Finance member', who: roster(BEC_ROSTER, 'finance'), at: rk.ordered.map((x) => x.s.sig?.at).filter(Boolean).sort().pop(),
    summary: rk.ready && rk.ordered.map((x, i) => `#${i + 1} ${first(x.v.name)} ${fmtSar(x.adj)}`).join(' · '),
    detail: rk.ready && <Mini rows={[['Rank', 'Bidder', 'Evaluated', 'Adjusted'], ...rk.ordered.map((x, i) => [`#${i + 1}`, x.v.name, fmtSar(x.s.evalPrice ?? x.v.price), fmtSar(x.adj)])]} /> };
  const verified = Object.values(ev?.verified ?? {}).filter(Boolean).length;
  const procV = { step: 26, en: 'Evaluation verified', role: 'Procurement member', who: roster(BEC_ROSTER, 'procurement'), summary: verified > 0 && `${verified} of ${vs.length} bidders verified complete` };
  const selV = vs.find((v) => v.id === ev?.selection?.vendor);
  const select = { step: 27, en: 'Vendor selected → Qualification', role: 'BEC Chairman', who: roster(BEC_ROSTER, 'chairman'), at: ev?.selection?.at, summary: selV && <>{selV.name}{ev?.selection?.reason ? ` · “${ev.selection.reason}”` : ''}</> };
  return [publish, raise, committee, record, verify, mom, tech, report, fin, legal, finRank, procV, select];
}

/** Where the case is: the current task's step, or the next one once it's done. */
function useCase() {
  const { task, request } = useTask();
  const { state } = useStore();
  const o = openingFor(task, state);
  const { rfp } = ctask(task, request, o);
  const cur = stepNo(task) + (state.done[task.id] ? 1 : 0);
  return { task, rfp, o, cur, stages: stagesFor(task, rfp, o) };
}

export function CaseStory() {
  const { task, cur, stages } = useCase();
  const [open, setOpen] = useState({});
  const done = stages.filter((s) => s.step < cur).length;
  const all = stages.every((s) => s.step >= cur || !s.detail || open[s.step]);
  return (
    <section className="proc-card cm-flush cs" data-case-story>
      <div className="proc-card-head">
        <span className="cm-grow"><h3 className="t-title" style={{ margin: 0 }}>Case story</h3><span className="t-caption muted">{done} of {stages.length} stages done · {task.req}</span></span>
        <span className="cm-bar-track"><span style={{ width: `${(done / stages.length) * 100}%` }} /></span>
        <button type="button" className="link-btn t-body-small" onClick={() => setOpen(all ? {} : Object.fromEntries(stages.filter((s) => s.step < cur && s.detail).map((s) => [s.step, true])))} data-story-expand>{all ? 'Collapse all' : 'Expand all'}</button>
      </div>
      <ol className="cs-stages">
        {stages.map((s, i) => {
          const st = s.step < cur ? 'done' : s.step === cur ? 'current' : 'next'; const ex = !!open[s.step];
          return (
            <li key={s.step} className={`cs-stage ${st}`} data-story-stage={s.step} data-story-state={st}>
              <span className="cs-dot t-caption-medium">{st === 'done' ? '✓' : i + 1}</span>
              <div className="cs-body">
                <div className="cs-title">
                  <span className="t-body-medium">{s.en}</span>
                  {st === 'current' && <span className="cs-here t-caption-medium">You are here</span>}
                  {st === 'done' && s.detail && <button type="button" className="link-btn t-caption cs-toggle" onClick={() => setOpen({ ...open, [s.step]: !ex })} data-story-toggle={s.step} aria-expanded={ex}>{ex ? 'Less' : 'Details'}</button>}
                </div>
                {st !== 'next' && <span className="cs-who t-caption muted">{s.who && <Avatar person={{ initials: ini(s.who.name) }} size={18} />}{s.who ? `${s.who.name} · ` : ''}{s.role}{s.at && st === 'done' ? ` · ${riyadh(s.at)}` : ''}</span>}
                {st === 'done' && s.summary && <span className="t-body-small cs-sum">{s.summary}</span>}
                {st === 'next' && <span className="t-caption muted">{s.role}</span>}
                {ex && s.detail && <div className="cs-detail">{s.detail}</div>}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** Compact "story so far" on the Required action tab. */
export function StoryStrip({ onOpen }) {
  const { cur, stages } = useCase();
  const done = stages.filter((s) => s.step < cur);
  const last = done[done.length - 1];
  return (
    <section className="cs-strip" data-story-strip>
      <div className="ev-row">
        <span className="t-caption-medium muted cm-eyebrow">Story so far</span>
        <ol className="cs-segs" aria-label="Stages">{stages.map((s) => { const st = s.step < cur ? 'done' : s.step === cur ? 'current' : 'next'; return <li key={s.step} title={s.en} className={st} />; })}</ol>
        {onOpen && <button type="button" className="link-btn t-body-small" onClick={onOpen} data-story-open>Full story →</button>}
      </div>
      {last && <span className="t-body-small cs-last"><strong>{last.en}</strong>{last.summary ? <> · {last.summary}</> : null}</span>}
    </section>
  );
}
