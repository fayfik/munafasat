// Scope template picker: tiles on the left, the selected template's text on the
// right — editable, so the requester can fill the [bracketed] parts before it
// goes into the scope. Edits apply to this request only; the library template
// (managed by Procurement) stays as it is.
import { useEffect, useRef, useState } from 'react';
import { Btn, Icon } from './ui.jsx';
import { Dialog } from './FormKit.jsx';
import { LIBRARY_VERSION, PLACEHOLDER_RX, placeholdersIn } from '../data/library.js';

export function ScopeTemplatePicker({ open, onClose, templates, current, onInsert }) {
  const [sel, setSel] = useState(templates[0]?.id);
  const [texts, setTexts] = useState({});
  const ta = useRef(null);
  useEffect(() => { if (open) { setSel(templates[0]?.id); setTexts({}); } }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const t = templates.find((x) => x.id === sel);
  const text = texts[sel] ?? t?.text ?? '';
  const edited = texts[sel] != null && texts[sel] !== t?.text;
  const holes = placeholdersIn(text);
  const has = String(current || '').trim().length > 0;

  const nextHole = () => {
    const el = ta.current; if (!el) return;
    const from = el.selectionEnd || 0;
    const rx = new RegExp(PLACEHOLDER_RX.source, 'g');
    let m; let first = null; let hit = null;
    while ((m = rx.exec(text))) { if (!first) first = m; if (m.index >= from && !hit) hit = m; }
    const g = hit || first; if (!g) return;
    el.focus(); el.setSelectionRange(g.index, g.index + g[0].length);
    // Bring the selection into view inside the box.
    const line = text.slice(0, g.index).split('\n').length;
    el.scrollTop = Math.max(0, (line - 3) * 22);
  };
  const insert = (mode) => { onInsert(text, mode, sel); onClose(); };

  return (
    <Dialog open={open} onClose={onClose} className="sheet tpl-sheet" title="Insert a scope template"
      sub="Pick a template, then fill its [bracketed] parts here or after inserting. Your edits apply to this request only."
      foot={<>
        <span className="t-caption muted grow lib-version">{LIBRARY_VERSION}</span>
        <Btn variant="secondary" onClick={onClose}>Cancel</Btn>
        {has ? <>
          <Btn variant="secondary" onClick={() => insert('append')} data-tpl-append>Add to end</Btn>
          <Btn variant="primary" onClick={() => insert('replace')} data-tpl-replace>Replace scope</Btn>
        </> : <Btn variant="primary" onClick={() => insert('replace')} data-tpl-insert>Insert</Btn>}
      </>}>
      <div className="tpl-pick">
        <div className="tpl-list" role="radiogroup" aria-label="Scope templates">
          {templates.map((o) => {
            const on = o.id === sel; const ed = texts[o.id] != null && texts[o.id] !== o.text;
            return (
              <button key={o.id} type="button" role="radio" aria-checked={on} className={`tpl-tile${on ? ' on' : ''}`} onClick={() => setSel(o.id)} data-tpl={o.id}>
                <span className="t-body-medium">{o.title}</span>
                <span className="t-body-small muted">{o.desc}</span>
                {ed && <span className="t-caption tpl-edited">Edited</span>}
              </button>
            );
          })}
        </div>
        <div className="tpl-view">
          <div className="tpl-view-head">
            <span className="t-body-medium">{t?.title}</span>
            {edited && <button type="button" className="link-btn t-body-small" onClick={() => setTexts((x) => { const y = { ...x }; delete y[sel]; return y; })} data-tpl-reset>Reset to original</button>}
          </div>
          <textarea ref={ta} className="finput tpl-text" value={text} onChange={(e) => setTexts((x) => ({ ...x, [sel]: e.target.value }))} aria-label={`${t?.title} template text`} data-tpl-text />
          <div className="tpl-holes">
            {holes.length
              ? <><span className="t-body-small"><b>{holes.length}</b> part{holes.length === 1 ? '' : 's'} to fill: <span className="muted">{[...new Set(holes)].slice(0, 4).join(', ')}{new Set(holes).size > 4 ? '…' : ''}</span></span>
                <button type="button" className="link-btn t-body-small" onClick={nextHole} data-tpl-next>Next part <Icon name="icon-arrow-right" size={14} /></button></>
              : <span className="t-body-small done-note"><Icon name="icon-check" size={14} /> Every bracketed part is filled</span>}
          </div>
        </div>
      </div>
    </Dialog>
  );
}
