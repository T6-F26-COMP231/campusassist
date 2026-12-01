import { useEffect, useState } from 'react';
import AppHeader from '../components/AppHeader';
import {
  DEACTIVATE_FAILED_MESSAGE,
  NO_HELPERS_MESSAGE,
  deactivateHelperAccount,
  helperStatus,
  isActive,
  loadHelperAccounts,
  markInactive,
} from '../lib/helperList';
import './RequestHelp.css';
import './OpenRequests.css';
import './ReviewReports.css';

// Story 29: the Administrator deactivates a former helper.
// loadHelpers resolves to { ok: true, helpers } or { ok: false, error }.
// onDeactivate saves the change and resolves to { ok: true } or { ok: false, error }.
// Both must stay the same functions between renders, or the helpers load again.
export default function DeactivateHelper({
  onBack,
  loadHelpers = loadHelperAccounts,
  onDeactivate = deactivateHelperAccount,
}) {
  const [load, setLoad] = useState({ loading: true, error: '', helpers: [], attempt: 0 });
  const [confirmingId, setConfirmingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [outcome, setOutcome] = useState(null);

  useEffect(() => {
    let cancelled = false;

    loadHelpers().then((result) => {
      if (cancelled) return;
      setLoad((current) => ({
        ...current,
        loading: false,
        error: result.ok ? '' : result.error,
        helpers: result.ok ? result.helpers : [],
      }));
    });

    return () => {
      cancelled = true;
    };
  }, [load.attempt, loadHelpers]);

  const retry = () =>
    setLoad((current) => ({ ...current, loading: true, error: '', attempt: current.attempt + 1 }));

  const ask = (id) => {
    setOutcome(null);
    setConfirmingId(id);
  };

  const deactivate = async (helper) => {
    setSaving(true);
    const result = await onDeactivate(helper.id);
    setSaving(false);
    setConfirmingId(null);

    // The list changes only after the change has been saved.
    if (result?.ok) {
      setLoad((current) => ({ ...current, helpers: markInactive(current.helpers, helper.id) }));
      setOutcome({ ok: true, name: helper.name });
    } else {
      setOutcome({ ok: false, error: result?.error || DEACTIVATE_FAILED_MESSAGE });
    }
  };

  return (
    <div className="screen">
      <AppHeader subtitle="Administrator" onBack={onBack} />

      <main className="content">
        <h2 className="page-title">Deactivate Helper Account</h2>
        <p className="reports__intro">A deactivated helper can no longer take requests.</p>

        <div role="status" aria-live="polite">
          {outcome?.ok && (
            <div className="notice notice--success">
              <span className="notice__icon" aria-hidden="true">&#10003;</span>
              {outcome.name} was deactivated and is now Inactive.
            </div>
          )}
        </div>
        {outcome && !outcome.ok && (
          <div className="notice notice--error" role="alert">
            <span className="notice__icon" aria-hidden="true">!</span>
            {outcome.error}
          </div>
        )}

        {load.loading ? (
          <div className="reports__empty" role="status">
            <p>Loading helper accounts...</p>
          </div>
        ) : load.error ? (
          <>
            <div className="notice notice--error" role="alert">
              <span className="notice__icon" aria-hidden="true">!</span>
              {load.error}
            </div>
            <button type="button" className="btn btn--secondary" onClick={retry}>
              Try again
            </button>
          </>
        ) : load.helpers.length === 0 ? (
          <div className="reports__empty">
            <p>{NO_HELPERS_MESSAGE}</p>
          </div>
        ) : (
          <ul className="report-list">
            {load.helpers.map((helper) => (
              <li key={helper.id}>
                <article className="report">
                  <h3>{helper.name}</h3>
                  <p><span>Email:</span> {helper.email}</p>
                  <p><span>Status:</span> {helperStatus(helper)}</p>

                  {isActive(helper) && confirmingId !== helper.id && (
                    <button
                      type="button"
                      className="btn btn--outline"
                      onClick={() => ask(helper.id)}
                      disabled={saving}
                    >
                      Deactivate
                      <span className="reports__sr"> {helper.name}</span>
                    </button>
                  )}

                  {confirmingId === helper.id && (
                    <section className="resolve__confirm" role="group" aria-labelledby="deactivate-title">
                      <h3 id="deactivate-title">Deactivate {helper.name}?</h3>
                      <p>They will no longer be able to take requests. You cannot undo this here.</p>
                      <div className="resolve__actions">
                        <button
                          type="button"
                          className="btn btn--primary"
                          onClick={() => deactivate(helper)}
                          disabled={saving}
                          autoFocus
                        >
                          {saving ? 'Deactivating...' : 'Yes, deactivate'}
                        </button>
                        <button
                          type="button"
                          className="btn btn--secondary"
                          onClick={() => setConfirmingId(null)}
                          disabled={saving}
                        >
                          Cancel
                        </button>
                      </div>
                    </section>
                  )}
                </article>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
