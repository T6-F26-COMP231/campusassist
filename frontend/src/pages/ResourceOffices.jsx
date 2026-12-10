import { useEffect, useState } from 'react';
import AppHeader from '../components/AppHeader';
import {
  NO_OFFICES_MESSAGE,
  loadResourceOffices,
  officesSummary,
  sortedOffices,
} from '../lib/resourceOffices';
import './RequestHelp.css';
import './SearchLocation.css';

// Story 15: the Campus User finds a campus resource office, such as the Bookstore.
// loadOffices resolves to { ok: true, offices } or { ok: false, error }.
// It must stay the same function between renders, or the offices load again.
export default function ResourceOffices({ onBack, loadOffices = loadResourceOffices }) {
  const [load, setLoad] = useState({ loading: true, error: '', offices: [], attempt: 0 });

  useEffect(() => {
    let cancelled = false;

    loadOffices().then((result) => {
      if (cancelled) return;
      setLoad((current) => ({
        ...current,
        loading: false,
        error: result.ok ? '' : result.error,
        offices: result.ok ? result.offices : [],
      }));
    });

    return () => {
      cancelled = true;
    };
  }, [load.attempt, loadOffices]);

  const retry = () =>
    setLoad((current) => ({ ...current, loading: true, error: '', attempt: current.attempt + 1 }));

  const shown = sortedOffices(load.offices);

  return (
    <div className="screen">
      <AppHeader subtitle="Resource Offices" onBack={onBack} />

      <main className="content">
        <h2 className="page-title">Resource Offices</h2>
        <p className="search__intro">Find the office that gives the service you need.</p>

        {load.loading ? (
          <p className="search__empty" role="status">Loading the resource offices...</p>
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
        ) : shown.length === 0 ? (
          <p className="search__empty" role="status">{NO_OFFICES_MESSAGE}</p>
        ) : (
          <>
            <p className="search__intro" role="status" aria-live="polite">
              {officesSummary(shown.length)}
            </p>
            <ul className="search__results">
              {shown.map((office) => (
                <li key={office.id}>
                  <article className="search__place">
                    <h3>{office.name}</h3>
                    {office.where && <p><strong>Where:</strong> {office.where}</p>}
                    {office.services && <p><strong>Services:</strong> {office.services}</p>}
                  </article>
                </li>
              ))}
            </ul>
          </>
        )}
      </main>
    </div>
  );
}
