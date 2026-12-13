// Non-AI build: the helpers that were AI touchpoints keep their place on the
// screen but act instantly and say where their content comes from — a rule,
// a standard template, or data already in the request. No sparkles, no
// gradient text, no "thinking" delays.
import { Icon } from './ui.jsx';

/** Secondary-sm button for an instant helper (insert a template, run a check). */
export function ActBtn({ onRun, label, icon = 'icon-file', disabled, className = '', ...rest }) {
  return (
    <button type="button" className={`btn btn-secondary-sm help-btn ${className}`} onClick={onRun} disabled={disabled} {...rest}>
      {icon && <Icon name={icon} size={16} />}{label}
    </button>
  );
}

/** Neutral info card for a system check or a list of things to reuse. */
export function InfoCard({ title, icon = 'icon-info', info, right, children, className = '', as: Tag = 'section', ...rest }) {
  return (
    <Tag className={`info-card ${className}`} {...rest}>
      {(title || right) && (
        <div className="info-card-head">
          <div className="info-card-title">{icon && <Icon name={icon} size={16} />}<span className="t-body-medium">{title}</span>{info}</div>
          {right}
        </div>
      )}
      {children}
    </Tag>
  );
}

/** Quiet note under content inserted from a template, until the person edits it. */
export function PrefillTag({ children = 'Inserted from a standard template — edit to fit this request' }) {
  return <span className="prefill-tag t-caption"><Icon name="icon-file" size={12} />{children}</span>;
}

/** Small "Pre-filled" marker next to a value set by a rule; the source shows on hover. */
export function PrefillMark({ title = 'Pre-filled from the item name' }) {
  return <span className="prefill-mark t-micro" title={title} aria-label={title}>Pre-filled</span>;
}
