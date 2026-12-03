import { useState } from 'react';
import AppHeader from '../components/AppHeader';
import {
  ALREADY_HAPPENED_MESSAGE,
  CANCELLED_MESSAGE,
  CANCELLED_STATUS,
  alreadyHappened,
  canCancel,
  cancelBooking,
} from '../lib/myBookings';
import './RequestHelp.css';
import './OpenRequests.css';

// Story 43: My Bookings shows a Cancel button for a booking the Campus User still needs to cancel.
export default function MyBookings({ bookings = [], onChange, onBack }) {
  const [notice, setNotice] = useState(null);

  const cancel = (booking) => {
    const result = cancelBooking(booking);
    if (!result.ok) {
      setNotice({ ok: false, text: result.error });
      return;
    }

    onChange?.(
      bookings.map((item) => (item.id === booking.id ? result.booking : item))
    );
    setNotice({ ok: true, text: result.message || CANCELLED_MESSAGE });
  };

  return (
    <div className="screen">
      <AppHeader subtitle="My Bookings" onBack={onBack} />
      <main className="content">
        <h2 className="page-title">My Bookings</h2>

        {notice?.ok && (
          <div className="notice notice--success" role="status">
            {notice.text}
          </div>
        )}
        {notice && !notice.ok && (
          <div className="notice notice--error" role="alert">
            {notice.text}
          </div>
        )}

        {bookings.length === 0 ? (
          <p>You have no bookings here yet.</p>
        ) : (
          <ul className="request-list">
            {bookings.map((booking) => (
              <li key={booking.id} className="request">
                <article className="request__card">
                  <h3>{booking.meetingPlace}</h3>
                  <p><span>Date:</span> {booking.date}</p>
                  <p><span>Time:</span> {booking.time}</p>
                  {booking.status === CANCELLED_STATUS && (
                    <p><span>Status:</span> {CANCELLED_STATUS}</p>
                  )}
                </article>
                {canCancel(booking) ? (
                  <div className="request__actions">
                    <button
                      type="button"
                      className="btn btn--outline"
                      onClick={() => cancel(booking)}
                    >
                      Cancel booking
                    </button>
                  </div>
                ) : booking.status !== CANCELLED_STATUS && alreadyHappened(booking) && (
                  <p>{ALREADY_HAPPENED_MESSAGE}</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
