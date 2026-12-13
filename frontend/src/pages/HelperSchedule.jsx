import { useEffect, useState } from 'react';
import AppHeader from '../components/AppHeader';
import { currentHelperId } from '../lib/helperIdentity';
import {
  NO_BOOKINGS_MESSAGE,
  loadHelperBookings,
  scheduleBookings,
  scheduleSummary,
} from '../lib/helperSchedule';
import './RequestHelp.css';
import './ReviewReports.css';

// Temporary helper identity until authentication is implemented.
const HELPER_ID = currentHelperId();

// Story 41: the helper sees the bookings assigned to them.
// loadBookings resolves to { ok: true, bookings } or { ok: false, error }.
// It must stay the same function between renders, or the bookings load again.
export default function HelperSchedule({ onBack, loadBookings = loadHelperBookings }) {
  const [load, setLoad] = useState({ loading: true, error: '', bookings: [], attempt: 0 });

  useEffect(() => {
    let cancelled = false;

    loadBookings(HELPER_ID).then((result) => {
      if (cancelled) return;
      setLoad((current) => ({
        ...current,
        loading: false,
        error: result.ok ? '' : result.error,
        bookings: result.ok ? result.bookings : [],
      }));
    });

    return () => {
      cancelled = true;
    };
  }, [load.attempt, loadBookings]);

  const retry = () =>
    setLoad((current) => ({ ...current, loading: true, error: '', attempt: current.attempt + 1 }));

  const shown = scheduleBookings(load.bookings);

  return (
    <div className="screen">
      <AppHeader subtitle="Helper Schedule" onBack={onBack} />

      <main className="content">
        <h2 className="page-title">My Schedule</h2>
        <p className="reports__intro">When and where to meet each user.</p>

        {load.loading ? (
          <div className="reports__empty" role="status">
            <p>Loading your bookings...</p>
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
        ) : shown.length === 0 ? (
          <div className="reports__empty">
            <p>{NO_BOOKINGS_MESSAGE}</p>
          </div>
        ) : (
          <>
            <p className="reports__summary" role="status" aria-live="polite">
              {scheduleSummary(shown.length)}
            </p>
            <ul className="report-list">
              {shown.map((booking) => (
                <li key={booking.id}>
                  <article className="report">
                    <h3>{booking.date} at {booking.time}</h3>
                    <p><span>Meeting place:</span> {booking.meetingPlace}</p>
                    <p><span>Details:</span> {booking.description || 'No details'}</p>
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
