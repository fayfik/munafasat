// Pick one standard template (radio) or several standard items (checkboxes)
// from the content library, then insert them. Used where the AI build drafted
// or suggested content.
import { useEffect, useState } from 'react';
import { Btn } from './ui.jsx';
import { Dialog } from './FormKit.jsx';
import { LIBRARY_VERSION } from '../data/library.js';

export function LibraryPicker({ open, onClose, title, sub, options, multi = false, cta = 'Insert', onApply, initial, note, confirmReplace }) {
  const [pick, setPick] = useState(multi ? [] : options[0]?.id);
  const [ask, setAsk] = useState(false);
  useEffect(() => { if (open) { setPick(initial ?? (multi ? [] : options[0]?.id)); setAsk(false); } }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const toggle = (id) => setPick((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const count = multi ? pick.length : 1;
  const apply = () => { onApply(multi ? pick : pick); onClose(); };
  return (
    <Dialog open={open} onClose={onClose} title={title} sub={sub}
      foot={ask
        ? <><span className="t-body-small grow lib-ask" role="alert">{confirmReplace}</span><Btn variant="secondary" onClick={() => setAsk(false)}>Back</Btn><Btn variant="primary" onClick={apply} data-lib-replace>Replace</Btn></>
        : <><span className="t-caption muted grow lib-version">{LIBRARY_VERSION}</span><Btn variant="secondary" onClick={onClose}>Cancel</Btn><Btn variant="primary" onClick={() => (confirmReplace ? setAsk(true) : apply())} disabled={multi && !count}>{typeof cta === 'function' ? cta(count) : cta}</Btn></>}>
      <div className="choice-stack" role={multi ? 'group' : 'radiogroup'} aria-label={title}>
        {options.map((o) => {
          const on = multi ? pick.includes(o.id) : pick === o.id;
          return (
            <label key={o.id} className={`choice-row${on ? ' on' : ''}${o.disabled ? ' off' : ''}`}>
              <input type={multi ? 'checkbox' : 'radio'} name={`lib-${title}`} checked={on} disabled={o.disabled} onChange={() => (multi ? toggle(o.id) : setPick(o.id))} />
              <span>
                <span className="t-body-medium">{o.title}</span>
                {o.desc && <span className="t-body-small muted">{o.desc}</span>}
                {o.disabled && <span className="t-caption muted">Already in this request</span>}
              </span>
            </label>
          );
        })}
      </div>
      {note && <p className="t-body-small muted" style={{ margin: '12px 0 0' }}>{note}</p>}
    </Dialog>
  );
}
