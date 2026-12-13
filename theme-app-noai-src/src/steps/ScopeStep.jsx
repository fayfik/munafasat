import { useState } from 'react';
import { Icon, Btn } from '../components/ui.jsx';
import { useForm, Block, FieldBlock, TextArea, Input, NumInput, DetailMeter, ActBtn, Dialog } from '../components/FormKit.jsx';
import { PrefillTag } from '../components/AiKit.jsx';
import { LibraryPicker } from '../components/LibraryPicker.jsx';
import { ScopeTemplatePicker } from '../components/ScopeTemplatePicker.jsx';
import { SCOPE_TEMPLATES, CLAUSES, LOCATIONS, placeholdersIn } from '../data/library.js';
import { Segment } from '../components/ui.jsx';
import { PROJECTS, CATEGORIES, DEPARTMENTS } from '../data/newRequest.js';
import { lockedCategories, workflowFor, MIN_WORDS } from '../lib/requestRules.js';

function endDate(start, n, unit) {
  if (!start || !n) return '';
  const d = new Date(start);
  if (unit === 'days') d.setDate(d.getDate() + Number(n)); else if (unit === 'months') d.setMonth(d.getMonth() + Number(n)); else d.setFullYear(d.getFullYear() + Number(n));
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function ScopeStep() {
  const { f, set } = useForm();
  const [wf, setWf] = useState(false);
  const [pick, setPick] = useState(null); // 'scope' | 'terms'
  const tpl = SCOPE_TEMPLATES.find((t) => t.id === f.scopeTemplate) || SCOPE_TEMPLATES.find((t) => t.text === f.scopeOfWork);
  const holes = placeholdersIn(f.scopeOfWork);
  const addClauses = (ids) => {
    const text = CLAUSES.filter((c) => ids.includes(c.id)).map((c) => c.text);
    const cur = String(f.scopeTerms || '').trim();
    const n0 = cur ? cur.split('\n').filter((l) => /^\d+\./.test(l)).length : 0;
    set('scopeTerms', [cur, ...text.map((t, i) => `${n0 + i + 1}. ${t}`)].filter(Boolean).join('\n'));
  };
  const usedClauses = CLAUSES.filter((c) => String(f.scopeTerms || '').includes(c.text)).map((c) => c.id);
  const p = PROJECTS.find((x) => x.id === f.projectId);
  const names = [...(p?.items.filter((i) => (f.selectedItemIds || []).includes(i.id)).map((i) => i.name) ?? []), ...(f.freeItems || []), ...f.boqItems.map((b) => b.itemName)].filter(Boolean);
  const locked = lockedCategories(names);
  const cats = [...new Set([...locked, ...f.scopeIncludes])];
  const stages = workflowFor(cats);
  const review = stages.filter((s) => ['cyber', 'ea', 'bcm'].includes(s));
  const today = new Date().toISOString().slice(0, 10);
  const past = f.startDate && f.startDate < today;
  const end = endDate(f.startDate, f.contractDuration, f.contractDurationType);

  return (
    <div className="stack">
      <Block title="What does this request include?" info="Picked from your project and items (locked). Add others if they apply — each category adds its reviewers to the approval workflow.">
        <div className="cat-grid" role="group" aria-label="Request categories">
          {CATEGORIES.map((c) => {
            const isLocked = locked.includes(c.id);
            const on = cats.includes(c.id);
            return (
              <button key={c.id} type="button" className={`cat${on ? ' on' : ''}${isLocked ? ' locked' : ''}`} aria-pressed={on} disabled={isLocked}
                title={isLocked ? 'Picked from your items' : undefined}
                onClick={() => set('scopeIncludes', on ? f.scopeIncludes.filter((x) => x !== c.id) : [...f.scopeIncludes, c.id])}>
                <span className="cat-check" aria-hidden="true">{on && <Icon name="icon-check-white" size={11} />}</span>
                <span className="cat-name"><span className="t-body-medium">{c.en}</span>{isLocked && <span className="t-caption muted">From your items</span>}</span>
                <span className="t-body-small muted">{c.desc}</span>
              </button>
            );
          })}
        </div>
        <div className="approvers t-body-small">
          <span className="muted">Reviewed by</span>
          <span>{review.length ? review.map((d) => DEPARTMENTS[d].en).join(', ') : 'Line manager, Finance and Procurement only'}</span>
          <button type="button" className="inline-link" onClick={() => setWf(true)}>See the approval workflow</button>
        </div>
      </Block>

      <Block title="Scope of work" info="Describe the full scope, deliverable expectations and technical requirements. Say what is delivered, where, by whom, and what is out of scope." actions={<ActBtn label="Insert scope template" onRun={() => setPick('scope')} />}>
        <FieldBlock id="q-scope" error={holes.length ? `Replace the ${holes.length} bracketed placeholder${holes.length === 1 ? '' : 's'}, like ${holes[0]}, before you continue.` : ''}>
          <TextArea id="q-scope-input" rows={holes.length || tpl ? 14 : 8} value={f.scopeOfWork} onChange={(e) => set('scopeOfWork', e.target.value)} placeholder={'Say what is delivered, where, by whom, and what is out of scope.\ne.g. Supply and implementation of an e-procurement system for 200 users, hosted in the Kingdom, with SAP ECC integration and 12 months of support.'} aria-label="Scope of work" />
          <div className="with-tag"><DetailMeter text={f.scopeOfWork} min={MIN_WORDS.scope} />{tpl && <PrefillTag>{holes.length ? `From the “${tpl.title}” template — fill in the brackets` : `From the “${tpl.title}” template`}</PrefillTag>}</div>
        </FieldBlock>
      </Block>

      <Block title="Scope-specific terms & conditions" info="Terms that apply only to this scope — compliance, hosting, warranty, subcontracting." actions={<ActBtn label="Add standard clauses" icon="icon-library" onRun={() => setPick('terms')} />}>
        <FieldBlock optional>
          <TextArea rows={5} value={f.scopeTerms} onChange={(e) => set('scopeTerms', e.target.value)} placeholder="Add any terms that apply to this scope, or add standard clauses…" aria-label="Scope-specific terms and conditions" />
          {usedClauses.length > 0 && <PrefillTag>{`${usedClauses.length} standard clause${usedClauses.length === 1 ? '' : 's'} from the library`}</PrefillTag>}
        </FieldBlock>
      </Block>

      <Block title="Contract duration & location">
        <div className="form-grid">
          <FieldBlock label="Where the work happens" wide id="q-location" hint="Pick a location or type your own.">
            <select className="finput" value={LOCATIONS.includes(f.executionLocation) ? f.executionLocation : ''} onChange={(e) => e.target.value && set('executionLocation', e.target.value)} aria-label="Pick an organisation location">
              <option value="">Pick an organisation location…</option>
              {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
            <TextArea rows={2} value={f.executionLocation} onChange={(e) => set('executionLocation', e.target.value)} placeholder="Or type the location, e.g. Head office — Riyadh" aria-label="Execution location" />
          </FieldBlock>
          <FieldBlock label="Start date" id="q-start" error={past ? 'Start date can’t be in the past — pick today or a later date.' : ''}>
            <Input id="q-start-input" type="date" min={today} value={f.startDate} onChange={(e) => set('startDate', e.target.value)} />
          </FieldBlock>
          <FieldBlock label="Duration" id="q-duration" hint={end ? `Ends around ${end}` : 'The end date is worked out for you'}>
            <div className="duration">
              <Segment size="sm" label="Duration unit" value={f.contractDurationType} onChange={(v) => set('contractDurationType', v)} items={[{ id: 'days', label: 'Days' }, { id: 'months', label: 'Months' }, { id: 'years', label: 'Years' }]} />
              <NumInput value={f.contractDuration} onChange={(v) => set('contractDuration', v === '' ? '' : String(v))} min={1} placeholder="e.g. 18" aria-label="Number of units" />
            </div>
          </FieldBlock>
        </div>
      </Block>

      <ScopeTemplatePicker open={pick === 'scope'} onClose={() => setPick(null)} templates={SCOPE_TEMPLATES} current={f.scopeOfWork}
        onInsert={(text, mode, id) => { set('scopeOfWork', mode === 'append' ? `${String(f.scopeOfWork || '').trimEnd()}\n\n${text}` : text); set('scopeTemplate', id); }} />
      <LibraryPicker open={pick === 'terms'} onClose={() => setPick(null)} title="Add standard clauses" sub="Tick the clauses that apply. They are added to the end of the terms as approved text."
        multi options={CLAUSES.map((c) => ({ id: c.id, title: c.title, desc: c.text, disabled: usedClauses.includes(c.id) }))} cta={(n) => (n ? `Add ${n} clause${n === 1 ? '' : 's'}` : 'Add clauses')}
        onApply={addClauses} />

      <Dialog open={wf} onClose={() => setWf(false)} title="How this request is approved" sub={`Based on: ${cats.map((c) => CATEGORIES.find((x) => x.id === c).en).join(', ') || 'no categories yet'}`} foot={<Btn variant="primary" onClick={() => setWf(false)}>Got it</Btn>}>
        <ol className="wf">
          {stages.map((s, i) => {
            const par = ['cyber', 'ea', 'bcm'].includes(s);
            const firstPar = par && !['cyber', 'ea', 'bcm'].includes(stages[i - 1]);
            return (
              <li key={s} className={par ? 'par' : ''}>
                {firstPar && review.length > 1 && <div className="t-caption muted wf-par">Parallel review — run at the same time, in any order</div>}
                <span className="num-dot">{i + 1}</span>
                <div><div className="t-body-medium">{DEPARTMENTS[s].en}</div><div className="t-body-small muted">{DEPARTMENTS[s].desc}</div></div>
              </li>
            );
          })}
        </ol>
      </Dialog>
    </div>
  );
}
