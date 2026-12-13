import { useState } from 'react';
import { Icon } from '../components/ui.jsx';
import { useForm, Block, Input, NumInput, ActBtn, TotalBar, MoreMenu, ConfirmDelete, sarFmt } from '../components/FormKit.jsx';
import { LibraryPicker } from '../components/LibraryPicker.jsx';
import { PAY_SCHEDULES } from '../data/library.js';
import { useTouched } from '../components/FormKit.jsx';
import { useImport } from '../components/AiImport.jsx';
import { totals, num, words, MIN_WORDS, stageDates, stageDateIssues } from '../lib/requestRules.js';
import { fmtGregorian } from '../components/DateField.jsx';

export function PaymentStep() {
  const { f, list } = useForm();
  const rows = list('paymentStages');
  const touched = useTouched();
  const [confirmAll, setConfirmAll] = useState(false);
  const [pick, setPick] = useState(false);
  const t = totals(f);
  const base = t.subtotal;
  // Stages run back to back from the contract start date (Scope of work) unless a date is set by hand.
  const dated = (rs) => { const ds = stageDates(rs, f.startDate); return rs.map((r, i) => ({ ...r, dueDate: r.dueDate || ds[i] || '' })); };
  const [importBtn, importBanner] = useImport('payment', (rs) => { const prev = f.paymentStages; rows.clear(); rows.addMany(dated(rs)); return () => { rows.clear(); rows.addMany(prev); }; });
  const auto = stageDates(f.paymentStages, f.startDate);
  const dateIssues = stageDateIssues(f.paymentStages, f.startDate);
  const canFill = !!f.startDate && f.paymentStages.some((r, i) => auto[i] && auto[i] !== r.dueDate);
  const totalDays = f.paymentStages.reduce((a, r) => a + num(r.durationDays), 0);
  const last = [...f.paymentStages].reverse().find((r) => r.dueDate)?.dueDate;

  return (
    <div className="stack" id="q-payment">
      <Block title="Payment stages" info="Tie each payment to a milestone. Enter a percentage or an amount — the other is worked out from the BOQ subtotal. The total must equal 100%."
        actions={<>{importBtn}<ActBtn label="Use a standard schedule" icon="icon-library" onRun={() => setPick(true)} />{f.paymentStages.length > 0 && <MoreMenu items={[{ label: 'Delete all stages', danger: true, onClick: () => setConfirmAll(true) }]} />}</>}>
        {importBanner}
        {f.paymentStages.length ? (
          <div className="table-scroll">
            <table className="plain-table edit-table">
              <thead><tr><th style={{ width: 52 }} aria-label="Order" /><th style={{ width: '19%' }}>Stage</th><th>Deliverables it pays for</th><th className="num" style={{ width: 84 }}>Duration</th><th style={{ width: 150 }}>Due date</th><th className="num" style={{ width: 80 }}>Share</th><th className="num" style={{ width: 128 }}>Amount (SAR)</th><th aria-label="Actions" style={{ width: 40 }} /></tr></thead>
              <tbody>
                {f.paymentStages.map((r, i) => {
                  const amount = typeof r.amount === 'number' ? r.amount : (num(r.percentage) / 100) * base;
                  const noDeliverable = !String(r.itemsDeliverables ?? '').trim() && touched.seen(`d-${r.id}`);
                  return (
                    <tr key={r.id}>
                      <td className="order-cell">
                        <button type="button" className="mini-btn" aria-label="Move up" disabled={i === 0} onClick={() => rows.move(r.id, -1)}>↑</button>
                        <button type="button" className="mini-btn" aria-label="Move down" disabled={i === f.paymentStages.length - 1} onClick={() => rows.move(r.id, 1)}>↓</button>
                      </td>
                      <td><Input value={r.stageName} onChange={(e) => rows.update(r.id, { stageName: e.target.value })} placeholder="Stage name…" aria-label={`Stage ${i + 1} name`} /></td>
                      <td>
                        <Input value={r.itemsDeliverables} onChange={(e) => rows.update(r.id, { itemsDeliverables: e.target.value })} onBlur={touched.leave(`d-${r.id}`)} placeholder="e.g. Signed design document" aria-label={`Stage ${i + 1} deliverables`} />
                        {noDeliverable && <div className="issue t-caption"><Icon name="icon-warn" size={12} />Name the deliverable this pays for</div>}
                      </td>
                      <td className="num"><NumInput value={r.durationDays ?? ''} max={3650} suffix="d" onChange={(v) => rows.update(r.id, { durationDays: v })} placeholder="0" aria-label={`Stage ${i + 1} duration in days`} data-pay-days={i} /></td>
                      <td>
                        <Input type="date" value={r.dueDate || ''} min={f.startDate || undefined} onChange={(e) => rows.update(r.id, { dueDate: e.target.value })} placeholder={auto[i] ? fmtGregorian(auto[i]) : 'Select date'} aria-label={`Stage ${i + 1} due date`} data-pay-due={i} />
                        {dateIssues[r.id] && <div className="issue t-caption"><Icon name="icon-warn" size={12} />{dateIssues[r.id]}</div>}
                      </td>
                      <td className="num"><NumInput value={r.percentage} max={100} suffix="%" onChange={(v) => rows.update(r.id, { percentage: v, amount: undefined })} placeholder="0" aria-label={`Stage ${i + 1} percentage`} /></td>
                      <td className="num"><NumInput value={base ? Math.round(amount * 100) / 100 : ''} disabled={!base} onChange={(v) => rows.update(r.id, { amount: v === '' ? undefined : v, percentage: v === '' || !base ? '' : Math.round((v / base) * 10000) / 100 })} placeholder={base ? '0' : 'Add BOQ first'} aria-label={`Stage ${i + 1} amount`} /></td>
                      <td className="row-actions"><button type="button" className="icon-btn" aria-label={`Delete stage ${i + 1}`} onClick={() => rows.remove(r.id)}><Icon name="icon-x" size={16} /></button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : <p className="empty-line t-body-small muted">No payment stages yet. Add them yourself, or start from a standard schedule and edit it.</p>}
        <div className="row-gap pay-foot">
          <button type="button" className="add-row" onClick={() => rows.add({ stageName: '', itemsDeliverables: '', durationDays: '', dueDate: '', percentage: '' })}><Icon name="icon-plus" size={14} />Add stage</button>
          <span className="grow" />
          {f.paymentStages.length > 0 && (f.startDate
            ? <span className="t-caption muted">Contract starts {fmtGregorian(f.startDate)}{totalDays ? ` · stages cover ${totalDays} days` : ''}{last ? ` · last payment ${fmtGregorian(last)}` : ''}</span>
            : <span className="t-caption muted">Set the start date in Scope of work to work out due dates</span>)}
          {canFill && <button type="button" className="link-btn t-body-small" onClick={() => f.paymentStages.forEach((r, i) => auto[i] && rows.update(r.id, { dueDate: auto[i] }))} data-pay-fill>Set due dates from durations</button>}
        </div>
      </Block>
      {f.paymentStages.length > 0 && <TotalBar label="Total" value={Math.round(t.payPct * 100) / 100} extra={base ? <span className="t-caption muted">of {sarFmt(base)} before VAT</span> : null} />}
      <LibraryPicker open={pick} onClose={() => setPick(false)} title="Use a standard schedule" sub={f.paymentStages.length ? 'Pick the schedule closest to your delivery. It replaces the current stages; edit the names, deliverables and shares after.' : 'Pick the schedule closest to your delivery, then edit the names, deliverables and shares.'}
        options={PAY_SCHEDULES.map((x) => ({ id: x.id, title: x.title, desc: x.desc }))} cta="Use schedule"
        confirmReplace={f.paymentStages.length ? `This replaces your ${f.paymentStages.length} current stage${f.paymentStages.length === 1 ? '' : 's'}. Replace them?` : undefined}
        onApply={(id) => { rows.clear(); rows.addMany(dated(PAY_SCHEDULES.find((x) => x.id === id).rows.map((x) => ({ ...x })))); }} />
      <ConfirmDelete open={confirmAll} onClose={() => setConfirmAll(false)} onConfirm={rows.clear} title="Delete all payment stages?" />
    </div>
  );
}
