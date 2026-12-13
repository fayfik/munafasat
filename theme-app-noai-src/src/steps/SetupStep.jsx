import { useState } from 'react';
import { Icon, Btn, Field, Tooltip } from '../components/ui.jsx';
import { useForm, Block, FieldBlock, TextArea, DetailMeter, ActBtn, Dialog, Choice } from '../components/FormKit.jsx';
import { PRIORITY_LEVELS } from '../lib/qualGuide.js';
import { InfoCard } from '../components/AiKit.jsx';
import { PROJECTS, COST_CENTERS, EXPENSE_TYPES } from '../data/newRequest.js';
import { similarFor, allPast, importPayload, IMPORT_SECTIONS } from '../data/aiContent.js';
import { expenseTypeOf, MIN_WORDS, uid } from '../lib/requestRules.js';
import { withAccounting } from '../lib/accounting.js';

export function SetupStep() {
  const { f, set, em } = useForm();
  const p = PROJECTS.find((x) => x.id === f.projectId);
  const cc = COST_CENTERS.find((c) => c.id === f.costCenterId);
  const items = p ? p.items.filter((i) => (f.selectedItemIds || []).includes(i.id)) : [];
  const [showAll, setShowAll] = useState(false);
  const shown = showAll ? items : items.slice(0, 4);

  return (
    <div className="stack">
      {em && (
        <div className="banner brand"><Icon name="icon-check-brand" size={16} /><div className="banner-text"><div className="t-body-medium">Direct purchase from the Etimad E-Market catalogue</div><div className="t-body-small">No competition, evaluation or qualification steps — set up the order and add your items.</div></div></div>
      )}

      <Block title="Project" info="Project and budgeted names come from the approved budget. Check with IT for any changes.">
        <div className="field-grid">
          <Field label="Project name">{p?.name}{p?.nameAr && <div dir="rtl" lang="ar" className="ar-under">{p.nameAr}</div>}</Field>
          <Field label="Project code">{p?.code}</Field>
          <Field label="Cost center">{cc ? `${cc.code} · ${cc.name}` : '—'}</Field>
        </div>
        {!em && <ExtraCostCenters />}
      </Block>

      <Block title="Budgeted items in this request" meta={`${items.length + (f.freeItems?.length || 0)} items`} info="Picked in the procurement route step. Go back to that step to change them.">
        {items.length || f.freeItems?.length ? (
          <table className="plain-table compact">
            <thead><tr><th>Item</th><th className="ar-col">Arabic name</th><th>Expense type</th></tr></thead>
            <tbody>
              {shown.map((i) => <tr key={i.id}><td>{i.name}</td><td className="muted ar-col" dir="rtl" lang="ar">{i.nameAr}</td><td className="muted">{EXPENSE_TYPES[expenseTypeOf(i)]}</td></tr>)}
              {(f.freeItems || []).map((n) => <tr key={n}><td>{n}</td><td className="muted ar-col">—</td><td className="muted">Added by you</td></tr>)}
            </tbody>
          </table>
        ) : <p className="t-body-small muted">No items in this request.</p>}
        {items.length > 4 && <button type="button" className="inline-link" style={{ marginTop: 8 }} onClick={() => setShowAll(!showAll)}>{showAll ? 'Show less' : `Show all ${items.length}`}</button>}
      </Block>

      <SimilarRequests project={p} />


      <Block title={em ? 'Purpose of purchase' : 'Purpose of this request'} info="Say why these items are needed. Your manager returns requests that don’t." actions={p?.purpose && !(f.purpose || '').includes(p.purpose) && <ActBtn label="Start from the project’s purpose" icon="icon-doc" onRun={() => set('purpose', [p.purpose, f.purpose].filter(Boolean).join(' '))} />}>
        <FieldBlock id="q-purpose">
          <TextArea id="q-purpose-input" rows={4} value={f.purpose} onChange={(e) => set('purpose', e.target.value)} placeholder={em ? 'Why are these items being purchased, and who will use them?' : 'What problem does this solve, who uses it, and why now?\ne.g. Replace the paper-based approval process in Finance with a system for 200 users before the FY27 audit.'} aria-label="Purpose" />
          <div className="with-tag">
            {!em ? <DetailMeter text={f.purpose} min={MIN_WORDS.purpose} /> : <span />}
          </div>
        </FieldBlock>
      </Block>
      {!em && (
        <Block id="q-priority" title="Project priority" info="How important this project is. It sets the recommended qualification ranges, and Procurement sees it when they plan the tender.">
          <Choice name="Project priority" options={PRIORITY_LEVELS.map((o) => ({ ...o, dot: true }))} value={f.projectPriority} onChange={(v) => set('projectPriority', v)} />
          {f.projectPriority && <p className="t-body-small muted fade-in" style={{ margin: '8px 0 0' }}>{PRIORITY_LEVELS.find((o) => o.id === f.projectPriority).hint}</p>}
        </Block>
      )}
    </div>
  );
}

/** Past requests in this project (same route) the requester can reuse — a plain search, newest first. */
function SimilarRequests({ project }) {
  const { f, patch, em } = useForm();
  const route = em ? 'emarket' : 'tendering';
  const list = project ? similarFor(project.id, route) : [];
  const [open, setOpen] = useState(false);
  const [browse, setBrowse] = useState(false);
  const imp = f.importedFrom;

  const doImport = (req) => {
    const next = importPayload(req, f, project, em);
    const prev = Object.fromEntries(Object.keys(next).map((k) => [k, f[k]]));
    const withIds = { ...next };
    if (next.boqItems) withIds.boqItems = next.boqItems.map((r) => withAccounting({ id: uid(), ...r }));
    ['paymentStages', 'technicalRequirements', 'evaluationCriteria'].forEach((k) => { if (next[k]) withIds[k] = next[k].map((r) => ({ id: uid(), ...r })); });
    patch({ ...withIds, importedFrom: { code: req.code, title: req.title, prev } });
    setBrowse(false); setOpen(false);
  };
  const undo = () => patch({ ...imp.prev, importedFrom: null });

  if (imp) {
    return (
      <div className="done-note" role="status">
        <Icon name="icon-check-brand" size={16} />
        <div className="grow">
          <span className="t-body-medium">Reused {imp.code} · {imp.title}</span>
          <span className="t-body-small muted">{em ? 'The purpose and catalogue items are now pre-filled.' : `${IMPORT_SECTIONS.join(', ')} are now pre-filled.`} Review each one before you submit.</span>
        </div>
        <button type="button" className="inline-link t-body-small" onClick={undo}>Undo</button>
      </div>
    );
  }
  if (!list.length) return null;

  const noun = em ? 'similar purchase' : 'similar request';
  return (
    <>
      <InfoCard className="similar" icon="icon-library" title={`Past ${em ? 'purchases' : 'requests'} in this project · ${list.length}`}
        info={<Tooltip text={em ? 'E-Market purchases made in this project before, newest first. Reuse one to pre-fill the purpose and catalogue items, then edit anything you need.' : 'Requests made in this project before, newest first. Reuse one to pre-fill the scope, BOQ, payment schedule and technical evaluation — then edit anything you need.'} label="About past requests" />}
        right={<button type="button" className="link-btn" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Hide' : 'Show'}<Icon name="icon-chevron-down-link" size={14} className="chev" /></button>}>
        {open && (
          <>
            <ul className="reuse-rows">
              {list.map((r) => <SimilarRow key={r.code} r={r} onImport={() => doImport(r)} />)}
            </ul>
            <button type="button" className="link-btn" onClick={() => setBrowse(true)}>Browse all requests<Icon name="icon-chevron-right-link" size={14} /></button>
          </>
        )}
      </InfoCard>
      <BrowseDialog open={browse} route={route} onClose={() => setBrowse(false)} onImport={doImport} />
    </>
  );
}

function SimilarRow({ r, onImport }) {
  return (
    <li className="reuse-row">
      <div className="grow">
        <span className="t-body-medium">{r.title}</span>
        <span className="t-caption muted">{r.code} · Created {r.created}</span>
      </div>
      <Btn variant="secondary-sm" onClick={onImport}>Reuse</Btn>
    </li>
  );
}

function BrowseDialog({ open, route, onClose, onImport }) {
  const [q, setQ] = useState('');
  const all = allPast(route).filter((r) => !q.trim() || `${r.title} ${r.code} ${r.by}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <Dialog open={open} onClose={onClose} title="Reuse a past request" sub="Pick a request to start from. You can edit everything it fills in." foot={<Btn variant="secondary" onClick={onClose}>Close</Btn>}>
      <label className="search people-search" style={{ marginBottom: 12 }}>
        <Icon name="icon-search" size={16} /><span className="sr-only">Search past requests</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by title, reference or person" />
      </label>
      <ul className="reuse-rows">
        {all.map((r) => (
          <li key={r.code} className="reuse-row">
            <div className="grow"><span className="t-body-medium">{r.title}</span><span className="t-caption muted">{r.code} · {r.value} · {r.by} · {r.created}</span></div>
            <Btn variant="secondary-sm" onClick={() => onImport(r)}>Reuse</Btn>
          </li>
        ))}
        {!all.length && <li className="t-body-small muted">No past requests match “{q}”.</li>}
      </ul>
    </Dialog>
  );
}

/* Additional cost centres that share the cost (design-review CostCenterPicker): search, view more. */
function ExtraCostCenters() {
  const { f, set } = useForm();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [more, setMore] = useState(false);
  const picked = f.extraCostCenters || [];
  const opts = COST_CENTERS.filter((c) => c.id !== f.costCenterId && (!q.trim() || `${c.code} ${c.name}`.toLowerCase().includes(q.trim().toLowerCase())));
  const shown = more || q ? opts : opts.slice(0, 5);
  const tog = (id) => set('extraCostCenters', (xs = []) => ((xs || []).includes(id) ? xs.filter((x) => x !== id) : [...(xs || []), id]));
  return (
    <div className="xcc">
      <div className="row-gap">
        <span className="t-label">Additional cost centers <span className="t-caption muted">(optional)</span></span>
        <button type="button" className="inline-link t-body-small" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Done' : picked.length ? 'Change' : 'Add cost center'}</button>
      </div>
      {picked.length > 0 && <div className="chips">{picked.map((id) => { const c = COST_CENTERS.find((x) => x.id === id); return c && <span key={id} className="chip">{c.code} · {c.name}<button type="button" className="chip-x" aria-label={`Remove ${c.code}`} onClick={() => tog(id)}><Icon name="icon-x" size={12} /></button></span>; })}</div>}
      {open && (
        <div className="xcc-pop">
          <label className="search"><Icon name="icon-search" size={16} /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or code…" aria-label="Search cost centers" autoFocus /></label>
          <ul className="xcc-list">
            {shown.map((c) => <li key={c.id}><label><input type="checkbox" checked={picked.includes(c.id)} onChange={() => tog(c.id)} /><span className="tnum t-body-small">{c.code}</span><span className="t-body-small">{c.name}</span></label></li>)}
            {!opts.length && <li className="t-body-small muted">No cost centers match your search.</li>}
          </ul>
          {!more && !q && opts.length > 5 && <button type="button" className="inline-link t-body-small" onClick={() => setMore(true)}>View more cost centers</button>}
        </div>
      )}
    </div>
  );
}
