import { useEffect, useState } from 'react';
import AppHeader from '../components/AppHeader';
import FloorPlan from '../components/FloorPlan';
import UserMessages from '../components/UserMessages';
import {
  ARRIVED_STATUS,
  ON_THE_WAY_STATUS,
  updateHelperStatus,
} from '../lib/helperStatus';
import {
  acceptHelpRequest,
  completeHelpRequest,
  fetchRequestStatus
} from '../lib/helpRequests';
import './RequestHelp.css';

// No login yet: the helper's user id comes from config until auth exists.
const HELPER_ID = import.meta.env.VITE_HELPER_ID;

// Story 22: after accepting, the helper marks the request as complete so it closes.
export default function AcceptRequest({ request, onBack, onDirections, onComplete = completeHelpRequest }) {
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('Pending');
  const [completing, setCompleting] = useState(false);
  const [completed, setCompleted] = useState(false);

  // Story 9 (#299): Check whether an accepted request was cancelled.
  useEffect(() => {
    if (!accepted || !request?.id) return undefined;

    let active = true;

    async function checkCancellation() {
      const result = await fetchRequestStatus(request.id);

      if (!active || !result.ok) return;

      if (result.request.status === 'Cancelled') {
        setStatus('Cancelled');
        setMessage('');
      }
    }

    checkCancellation();

    const timer = setInterval(checkCancellation, 10000);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [accepted, request?.id]);

  const handleAccept = async () => {
    if (!request.id) return;
    setBusy(true);
    setError('');
    setMessage('');
    const result = await acceptHelpRequest(request.id, HELPER_ID);
    setBusy(false);
    if (result.ok) {
      setAccepted(true);
      setMessage(result.message);
      setStatus(result.request?.status || 'Accepted');
    } else {
      setError(result.error);
    }
  };

  // Story 20 (#306): On the way and Arrived on this screen. The saved request is not changed here.
  function chooseStatus(next) {
    const result = updateHelperStatus(status, next);
    if (!result.ok) {
      setError(result.error);
      setMessage('');
      return;
    }
    setStatus(result.status);
    setMessage(result.message);
    setError('');
  }

  const handleComplete = async () => {
    if (!request.id || completing || completed) return;
    setCompleting(true);
    setError('');
    setMessage('');
    const result = await onComplete(request.id);
    setCompleting(false);
    if (result.ok) {
      setCompleted(true);
      setMessage(result.message);
      setStatus(result.request?.status || 'Completed');
    } else {
      setError(result.error);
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
          disabled={accepted || busy || !request.id}
        >
          {accepted ? 'Accepted' : busy ? 'Accepting…' : 'Accept Request'}
        </button>
        {accepted && status !== 'Cancelled' && status !== 'Completed' && status !== ARRIVED_STATUS && (
          <>
            <button type="button" className="btn btn--secondary" onClick={() => chooseStatus(ON_THE_WAY_STATUS)}>
              On the way
            </button>
            <button type="button" className="btn btn--secondary" onClick={() => chooseStatus(ARRIVED_STATUS)}>
              Arrived
            </button>
          </>
        )}
        {accepted && (
          <button
            type="button"
            className="btn btn--primary"
            onClick={handleComplete}
            disabled={completing || completed}
          >
            {completed ? 'Completed' : completing ? 'Completing…' : 'Mark Complete'}
          </button>
        )}
        {message && (
          <div className="notice notice--success" role="status">
            {message}
          </div>
        )}
        {status === 'Cancelled' && (
          <div className="notice notice--error" role="alert">
            This help request has been cancelled by the Campus User.
            You no longer need to go to the location.
          </div>
        )}
        <button
          type="button"
          className="btn btn--secondary"
          onClick={onDirections}
          disabled={status === 'Cancelled'}
        >
          Directions to this user
        </button>
        {request.id && <UserMessages requestId={request.id} />}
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
          <button type="button" className="btn btn--secondary" onClick={onBack}>
            Back to open requests
          </button>
        )}
      </main>
    </div>
  );
}