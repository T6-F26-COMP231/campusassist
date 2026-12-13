import { useEffect, useState } from 'react';
import AppHeader from '../components/AppHeader';
import {
  NO_ENTRANCES_IN_BUILDING_MESSAGE,
  NO_ENTRANCES_MESSAGE,
  entranceBuildings,
  entrancesSummary,
  filterEntrances,
  loadEntrances,
} from '../lib/entrances';
import './RequestHelp.css';
import './SearchLocation.css';
import './AccessibleFacilities.css';

// Story 33: the Visitor finds an accessible entrance.
// loadList resolves to { ok: true, entrances } or { ok: false, error }.
// It must stay the same function between renders, or the entrances load again.
export default function AccessibleEntrances({ onBack, loadList = loadEntrances }) {
  const [load, setLoad] = useState({ loading: true, error: '', entrances: [], attempt: 0 });
  const visible = filterEntrances(load.entrances);
  const [building, setBuilding] = useState('');

  useEffect(() => {
    let cancelled = false;

    loadList().then((result) => {
      if (cancelled) return;
      setLoad((current) => ({
        ...current,
        loading: false,
        error: result.ok ? '' : result.error,
        entrances: result.ok ? result.entrances : [],
      }));
    });

    return () => {
      cancelled = true;
    };
  }, [load.attempt, loadList]);

  const retry = () =>
    setLoad((current) => ({ ...current, loading: true, error: '', attempt: current.attempt + 1 }));

  const buildings = entranceBuildings(load.entrances);
  const shown = filterEntrances(load.entrances, building);

  return (
    <div className="screen">
      <AppHeader subtitle="Accessible Entrances" onBack={onBack} />

      <main className="content">
        <h2 className="page-title">Accessible Entrances</h2>
        <p className="search__intro">Find an entrance you can use to get into a building easily.</p>

        {load.loading ? (
          <p className="search__empty" role="status">Loading the accessible entrances...</p>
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
        ) : visible.length === 0  ? (
          <p className="search__empty" role="status">{NO_ENTRANCES_MESSAGE}</p>
        ) : (
          <>
            <label className="filters__block">
              <span>Building</span>
              <select value={building} onChange={(event) => setBuilding(event.target.value)}>
                <option value="">All of campus</option>
                {buildings.map((name) => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
            </label>

            {shown.length === 0 ? (
              <p className="search__empty" role="status">{NO_ENTRANCES_IN_BUILDING_MESSAGE}</p>
            ) : (
              <>
                <p className="search__intro" role="status" aria-live="polite">
                  {entrancesSummary(shown.length)}
                </p>
                <ul className="search__results">
                  {shown.map((entrance) => (
                    <li key={entrance.id}>
                      <article className="search__place">
                        <h3>{entrance.name}</h3>
                        {entrance.building && <p><strong>Building:</strong> {entrance.building}</p>}
                        {Number.isFinite(entrance.metres) && <p><strong>Distance:</strong> {entrance.metres} m</p>}
                        {entrance.features?.length > 0 && (
                          <p><strong>Features:</strong> {entrance.features.join(', ')}</p>
                        )}
                      </article>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}
