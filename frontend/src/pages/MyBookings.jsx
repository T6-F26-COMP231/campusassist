import { useState } from 'react';
import AppHeader from '../components/AppHeader';
import { NOT_ASSIGNED_TEXT, assignedHelperName } from '../lib/bookings';
import {
  CANCELLED_MESSAGE,
  CANCELLED_STATUS,
  NO_BOOKINGS_MESSAGE,
  canCancel,
  cancelSavedBooking,
  orderedBookings,
  upcomingSummary,
} from '../lib/myBookings';
import './RequestHelp.css';
import './OpenRequests.css';

// Story 42: My Bookings lists the upcoming bookings, soonest first, with when, where and the helper.
// Story 43: it shows a Cancel button for a booking the Campus User still needs to cancel.
export default function MyBookings({ bookings = [], onChange, onBack }) {
  const [notice, setNotice] = useState(null);

  const cancel = async (booking) => {
    const result = await cancelSavedBooking(booking);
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
        <p role="status" aria-live="polite">{upcomingSummary(bookings)}</p>        ) : (
          <>
          {upcomingSummary(bookings) && (
            <p role="status" aria-live="polite">{upcomingSummary(bookings)}</p>
          )}
          <ul className="request-list">
            {orderedBookings(bookings).map((booking) => (
              <li key={booking.id} className="request">
                <article className="request__card">
                  <h3>{booking.meetingPlace}</h3>
                  <p><span>Date:</span> {booking.date}</p>
                  <p><span>Time:</span> {booking.time}</p>
                  <p><span>Assigned helper:</span> {assignedHelperName(booking) || NOT_ASSIGNED_TEXT}</p>
                  {booking.description && <p><span>Details:</span> {booking.description}</p>}
                  {booking.status === CANCELLED_STATUS && (
                    <p><span>Status:</span> {CANCELLED_STATUS}</p>
                  )}
                </article>
                {canCancel(booking) && (
                  <div className="request__actions">
                    <button
                      type="button"
                      className="btn btn--outline"
                      onClick={() => cancel(booking)}
                    >
                      Cancel booking
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
          </>
        )}
      </main>
    </div>
  );
}
