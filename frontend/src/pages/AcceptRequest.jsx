
import { useEffect, useRef, useState } from 'react';
import AppHeader from '../components/AppHeader';
import FloorPlan from '../components/FloorPlan';
import UserMessages from '../components/UserMessages';
import HelperMessageBox from '../components/HelperMessageBox';
import { sendHelperMessage } from '../lib/helperMessages';
import {
  ARRIVED_STATUS,
  ON_THE_WAY_STATUS,
  updateHelperStatus
} from '../lib/helperStatus';
import {
  acceptHelpRequest,
  completeHelpRequest,
  fetchRequestStatus,
  updateHelpRequestStatus
} from '../lib/helpRequests';
import {
  requestBrowserNotificationPermission,
  showCancellationBrowserNotification
} from '../lib/browserNotifications';
import './RequestHelp.css';

// No login yet: the helper's user id comes from config until auth exists.
const HELPER_ID = import.meta.env.VITE_HELPER_ID;

// Story 22: After accepting, the helper can mark the request complete.
export default function AcceptRequest({
  request,
  onBack,
  onDirections,
  onComplete = completeHelpRequest
}) {
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('Pending');

  const [notificationMessage, setNotificationMessage] = useState('');
  const notificationSentRef = useRef(false);

  const [completing, setCompleting] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Story 9: Check whether the accepted request was cancelled.
  useEffect(() => {
    if (!accepted || !request?.id) return undefined;

    let active = true;

    async function checkCancellation() {
      const result = await fetchRequestStatus(request.id);

      if (!active || !result.ok) return;

      if (result.request.status === 'Cancelled') {
        setStatus('Cancelled');
        setMessage('');

        if (!notificationSentRef.current) {
          notificationSentRef.current = true;
          showCancellationBrowserNotification(request);
        }
      }

      if (result.request.status === 'Completed') {
        setStatus('Completed');
        setCompleted(true);
      }
    }

    checkCancellation();

    const timer = setInterval(checkCancellation, 10000);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [accepted, request?.id]);

  // Story 21 (#313): Send a message from the assigned helper.
  const handleSendHelperMessage = async (text, requestId) => {
    return await sendHelperMessage(requestId, HELPER_ID, text);
  };

  const handleAccept = async () => {
    if (!request?.id || busy || accepted) return;

    setBusy(true);
    setError('');
    setMessage('');

    try {
      const result = await acceptHelpRequest(request.id, HELPER_ID);

      if (result.ok) {
        setAccepted(true);
        setMessage(result.message);
        setStatus(result.request?.status || 'Accepted');
      } else {
        setError(result.error);
      }
    } catch {
      setError('Unable to accept the request.');
    } finally {
      setBusy(false);
    }
  };

  // Story 20: Update the displayed helper status.
  async function chooseStatus(next) {
    const validation = updateHelperStatus(status, next);

    if (!validation.ok) {
      setError(validation.error);
      setMessage('');
      return;
    }

    if (!request?.id || updatingStatus) return;

    setUpdatingStatus(true);
    setError('');
    setMessage('');

    try {
      const result = await updateHelpRequestStatus(request.id, next, HELPER_ID);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      setStatus(result.status || validation.status);
      setMessage(validation.message);
    } finally {
      setUpdatingStatus(false);
    }
  }

  // Story 22: Complete the assigned request.
  const handleComplete = async () => {
    if (
      !request?.id ||
      !accepted ||
      completing ||
      completed ||
      status === 'Cancelled'
    ) {
      return;
    }

    setCompleting(true);
    setError('');
    setMessage('');

    try {
      const result = await onComplete(request.id, HELPER_ID);

      if (result.ok) {
        setCompleted(true);
        setStatus(result.request?.status || 'Completed');
        setMessage(result.message || 'Help request completed successfully.');
      } else {
        setError(result.error || 'Unable to complete the request.');
      }
    } catch {
      setError('Unable to complete the request.');
    } finally {
      setCompleting(false);
    }
  };

  return (
    <div className="screen">
      <AppHeader subtitle="Accept a request" onBack={onBack} />

      <main className="content">
        <h2 className="page-title">Accept this request</h2>

        <dl className="request-details">
          <div>
            <dt>Location</dt>
            <dd>{request.location}</dd>
          </div>

          <div>
            <dt>Needs</dt>
            <dd>{request.need}</dd>
          </div>

          {request.description && (
            <div>
              <dt>Details</dt>
              <dd>{request.description}</dd>
            </div>
          )}

          <div>
            <dt>Status</dt>
            <dd>{status}</dd>
          </div>
        </dl>

        <FloorPlan location={request.location} />

        <button
          type="button"
          className="btn btn--primary"
          onClick={handleAccept}
          disabled={
            accepted ||
            busy ||
            !request?.id ||
            status === 'Cancelled' ||
            status === 'Completed'
          }
        >
          {accepted ? 'Accepted' : busy ? 'Accepting...' : 'Accept Request'}
        </button>

        {/* Story 9: Browser notifications */}
        <button
          type="button"
          className="btn btn--secondary"
          onClick={async () => {
            const result = await requestBrowserNotificationPermission();

            setNotificationMessage(
              result.ok
                ? 'Browser notifications enabled.'
                : result.error
            );
          }}
        >
          Enable Browser Notifications
        </button>

        {notificationMessage && (
          <div className="notice" role="status">
            {notificationMessage}
          </div>
        )}

        {/* Story 20: On the Way and Arrived buttons */}
        {accepted &&
          status !== 'Cancelled' &&
          status !== 'Completed' &&
          status !== ARRIVED_STATUS && (
            <>
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => chooseStatus(ON_THE_WAY_STATUS)}
                disabled={updatingStatus}
              >
                {updatingStatus ? 'Updating...' : 'On the way'}
              </button>

              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => chooseStatus(ARRIVED_STATUS)}
                disabled={updatingStatus}
              >
                {updatingStatus ? 'Updating...' : 'Arrived'}
              </button>
            </>
          )}

        {/* Story 22: Mark Complete button */}
        {accepted && (
          <button
            type="button"
            className="btn btn--primary"
            onClick={handleComplete}
            disabled={
              completing ||
              completed ||
              status === 'Cancelled' ||
              status === 'Completed'
            }
          >
            {completed
              ? 'Completed'
              : completing
                ? 'Completing...'
                : 'Mark Complete'}
          </button>
        )}

        {message && (
          <div className="notice notice--success" role="status">
            {message}
          </div>
        )}

        {/* Story 9: Cancellation warning */}
        {status === 'Cancelled' && (
          <div className="notice notice--error" role="alert">
            This help request has been cancelled by the Campus User.
            You no longer need to go to the location.
          </div>
        )}

        {/* Story 22: Completion confirmation */}
        {status === 'Completed' && (
          <div className="notice notice--success" role="status">
            This help request is completed.
          </div>
        )}

        <button
          type="button"
          className="btn btn--secondary"
          onClick={onDirections}
          disabled={
            status === 'Cancelled' ||
            status === 'Completed'
          }
        >
          Directions to this user
        </button>

        {/* Story 11: Campus User messages */}
        {request.id && (
          <UserMessages requestId={request.id} />
        )}

        {/* Story 21: Helper message box */}
        {request.id && (
          <HelperMessageBox
            key={request.id}
            requestId={request.id}
            disabled={
              !accepted ||
              completed ||
              status === 'Cancelled' ||
              status === 'Completed'
            }
            onSend={handleSendHelperMessage}
          />
        )}

        {!request.id && (
          <div className="notice notice--error" role="alert">
            No request selected.
          </div>
        )}

        {error && (
          <div className="notice notice--error" role="alert">
            {error}
          </div>
        )}

        {(accepted || error) && (
          <button
            type="button"
            className="btn btn--secondary"
            onClick={onBack}
          >
            Back to open requests
          </button>
        )}
      </main>
    </div>
  );
}
