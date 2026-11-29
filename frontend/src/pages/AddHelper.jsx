import { useRef, useState } from 'react';
import AppHeader from '../components/AppHeader';
import { buildHelperAccount, saveHelperAccount } from '../lib/helperAccounts';
import './RequestHelp.css';
import './ReportBarrier.css';

// Story 28: the Administrator adds a helper account.
// onAdd saves the account and resolves to { ok: true } or { ok: false, error }.
export default function AddHelper({ onBack, onAdd = saveHelperAccount }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState({});
  const [added, setAdded] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const summary = useRef(null);

  const submit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const result = buildHelperAccount({ name, email });
    setSubmitError('');

    if (!result.ok) {
      setErrors(result.errors);
      // Move to the problem list so a screen reader announces it.
      setTimeout(() => summary.current?.focus(), 0);
      return;
    }

    setErrors({});
    setSubmitting(true);
    const saved = await onAdd(result.account);
    setSubmitting(false);

    if (saved.ok) setAdded(result.account);
    else setSubmitError(saved.error);
  };

  const addAnother = () => {
    setName('');
    setEmail('');
    setAdded(null);
  };

  if (added) {
    return (
      <div className="screen">
        <AppHeader subtitle="Administrator" onBack={onBack} />
        <main className="content success">
          <div className="success__check" aria-hidden="true">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          </div>
          <h2>Helper added</h2>
          <p>The helper account was saved.</p>
          <dl className="request-details barrier__summary">
            <div><dt>Name</dt><dd>{added.name}</dd></div>
            <div><dt>Email</dt><dd>{added.email}</dd></div>
          </dl>
          <button className="btn btn--primary" onClick={addAnother}>
            Add another helper
          </button>
          <button className="btn btn--secondary" onClick={onBack}>
            Back to Admin Home
          </button>
        </main>
      </div>
    );
  }

  const problems = Object.entries(errors);

  return (
    <div className="screen">
      <AppHeader subtitle="Administrator" onBack={onBack} />

      <form className="content" onSubmit={submit} noValidate>
        <h2 className="page-title">Add Helper Account</h2>
        <p className="barrier__intro">Add a new helper so they can take requests.</p>

        {problems.length > 0 && (
          <div className="notice notice--error barrier__problems" role="alert" tabIndex={-1} ref={summary}>
            <span className="notice__icon" aria-hidden="true">!</span>
            <div>
              <strong>Please fix {problems.length === 1 ? 'this' : 'these'} before adding:</strong>
              <ul>
                {problems.map(([field, message]) => (
                  <li key={field}>{message}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <div className="field">
          <label htmlFor="helper-name">
            Name <span className="barrier__required">(required)</span>
          </label>
          <input
            id="helper-name"
            type="text"
            value={name}
            placeholder="e.g. Sam Lee"
            autoComplete="off"
            onChange={(e) => setName(e.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'helper-name-error' : undefined}
          />
          {errors.name && <p id="helper-name-error" className="barrier__error">{errors.name}</p>}
        </div>

        <div className="field">
          <label htmlFor="helper-email">
            Email <span className="barrier__required">(required)</span>
          </label>
          {/* type="text" keeps the shared input style; inputMode still gives the email keyboard. */}
          <input
            id="helper-email"
            type="text"
            inputMode="email"
            autoCapitalize="none"
            spellCheck={false}
            value={email}
            placeholder="e.g. sam.lee@example.com"
            autoComplete="off"
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'helper-email-error' : undefined}
          />
          {errors.email && <p id="helper-email-error" className="barrier__error">{errors.email}</p>}
        </div>

        {submitError && (
          <div className="notice notice--error" role="alert">
            {submitError}
          </div>
        )}

        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {submitting ? 'Adding...' : 'Add helper'}
        </button>
      </form>
    </div>
  );
}
