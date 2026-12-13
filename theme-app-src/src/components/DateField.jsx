// Date field with a calendar that shows Gregorian or Hijri (Umm al-Qura) — one switch, remembered app-wide.
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './ui.jsx';

/* Calendar preference shared by every date field. */
const subs = new Set();
let cal = (() => { try { return localStorage.getItem('munafasat.calendar') || 'gregorian'; } catch { return 'gregorian'; } })();
export const setCalendar = (c) => { cal = c; try { localStorage.setItem('munafasat.calendar', c); } catch { /* storage unavailable */ } subs.forEach((f) => f()); };
export const useCalendar = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => cal);

const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (v) => { if (!v) return null; const d = new Date(`${v}T12:00:00`); return Number.isNaN(+d) ? null : d; };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const H = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric' });
const hParts = (d) => Object.fromEntries(H.formatToParts(d).filter((p) => p.type !== 'literal').map((p) => [p.type, Number.parseInt(p.value, 10)]));
const HMONTH = new Intl.DateTimeFormat('en-GB-u-ca-islamic-umalqura-nu-latn', { month: 'long', year: 'numeric' });
const HFULL = new Intl.DateTimeFormat('en-GB-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
const GFULL = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const GMONTH = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' });
export const fmtGregorian = (v) => { const d = parse(v); return d ? GFULL.format(d) : ''; };
export const fmtHijri = (v) => { const d = parse(v); return d ? HFULL.format(d).replace(/\s*AH$/, ' AH') : ''; };

/** The days of the month that contains `anchor`, in the chosen calendar. */
function monthOf(anchor, c) {
  if (c === 'gregorian') {
    const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1, 12);
    const days = []; for (let d = first; d.getMonth() === first.getMonth(); d = addDays(d, 1)) days.push(d);
    return { title: GMONTH.format(first), days, num: (d) => d.getDate() };
  }
  const first = addDays(anchor, -(hParts(anchor).day - 1));
  const m = hParts(first).month; const days = [];
  for (let d = first; hParts(d).month === m; d = addDays(d, 1)) days.push(d);
  return { title: HMONTH.format(first), days, num: (d) => hParts(d).day };
}

export function DateField({ value, onChange, min, max, disabled, className = '', placeholder = 'Select date', id, ...rest }) {
  const c = useCalendar();
  const [open, setOpen] = useState(false);
  const sel = parse(value);
  const [anchor, setAnchor] = useState(() => sel || new Date());
  const btn = useRef(null); const pop = useRef(null);
  const [pos, setPos] = useState(null);
  const place = () => {
    if (!btn.current) return;
    const r = btn.current.getBoundingClientRect(); const h = 372;
    setPos({ left: Math.max(8, Math.min(r.left, innerWidth - 304)), top: r.bottom + 6 + h > innerHeight ? Math.max(8, r.top - 6 - h) : r.bottom + 6 });
  };
  useLayoutEffect(() => { if (open) place(); }, [open]);
  useEffect(() => {
    if (!open) return;
    const k = (e) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } };
    const out = (e) => { if (!pop.current?.contains(e.target) && !btn.current?.contains(e.target)) setOpen(false); };
    // The calendar follows its field when the page scrolls.
    const follow = (e) => { if (!pop.current?.contains(e.target)) place(); };
    document.addEventListener('keydown', k, true); document.addEventListener('mousedown', out); window.addEventListener('scroll', follow, true); window.addEventListener('resize', place);
    return () => { document.removeEventListener('keydown', k, true); document.removeEventListener('mousedown', out); window.removeEventListener('scroll', follow, true); window.removeEventListener('resize', place); };
  }, [open]);
  // Inside a modal <dialog> the calendar must live in the dialog, or the top layer hides it.
  const m = monthOf(anchor, c);
  const lead = m.days[0].getDay(); // weeks start on Sunday
  const today = iso(new Date());
  const off = (d) => (min && iso(d) < min) || (max && iso(d) > max);
  const pick = (d) => { onChange?.({ target: { value: iso(d) } }); setOpen(false); };
  const shown = value ? (c === 'hijri' ? fmtHijri(value) : fmtGregorian(value)) : '';
  return (
    <>
      <button type="button" ref={btn} id={id} disabled={disabled} className={`finput date-field ${className}${value ? '' : ' empty'}`} aria-haspopup="dialog" aria-expanded={open}
        onClick={() => { setAnchor(sel || new Date()); setOpen(!open); }} data-date-value={value || ''} {...rest}>
        <span className="date-field-text">{shown || placeholder}</span>
        <Icon name="icon-calendar" size={16} />
      </button>
      {open && pos && createPortal(
        <div ref={pop} className="cal-pop" role="dialog" aria-label="Choose date" style={{ left: pos.left, top: pos.top }} data-cal={c}>
          <div className="cal-switch" role="tablist" aria-label="Calendar">
            {[['gregorian', 'Gregorian'], ['hijri', 'Hijri']].map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={c === k} className={`t-body-small${c === k ? ' on' : ''}`} onClick={() => setCalendar(k)} data-cal-switch={k}>{l}</button>)}
          </div>
          <div className="cal-head">
            <button type="button" className="icon-btn" aria-label="Previous month" onClick={() => setAnchor(addDays(m.days[0], -1))} data-cal-prev>‹</button>
            <span className="t-body-medium">{m.title}</span>
            <button type="button" className="icon-btn" aria-label="Next month" onClick={() => setAnchor(addDays(m.days[m.days.length - 1], 1))} data-cal-next>›</button>
          </div>
          <div className="cal-grid t-caption">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((w) => <span key={w} className="cal-wd muted">{w}</span>)}
            {Array.from({ length: lead }, (_, i) => <span key={`b${i}`} />)}
            {m.days.map((d) => { const v = iso(d); return (
              <button key={v} type="button" disabled={off(d)} className={`cal-day t-body-small${v === value ? ' on' : ''}${v === today ? ' today' : ''}`} onClick={() => pick(d)} data-cal-day={v}
                title={c === 'hijri' ? fmtGregorian(v) : fmtHijri(v)}>{m.num(d)}</button>
            ); })}
          </div>
          <div className="cal-foot t-caption muted">
            {value ? <><span>{fmtGregorian(value)}</span><span>{fmtHijri(value)}</span></> : <span>No date selected</span>}
            <button type="button" className="link-btn t-caption" onClick={() => pick(new Date())} disabled={off(new Date())}>Today</button>
          </div>
        </div>, btn.current?.closest('dialog[open]') || document.body)}
    </>
  );
}
