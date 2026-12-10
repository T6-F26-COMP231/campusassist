// Story 9 (#297): the Campus User cancels a help request from My Help Request Status.
// The saved record is not changed here. The screen shows the request as cancelled.
export const CANCELLED_STATUS = 'Cancelled';
export const CANCELLED_MESSAGE = 'Your request was cancelled.';
export const ALREADY_CANCELLED_MESSAGE = 'This request is already cancelled.';

const API_BASE = (
  import.meta.env?.VITE_API_URL || 'http://localhost:5000'
).replace(/\/$/, '');

// Story 9 (#301): Cancel the saved request through the backend.
export async function cancelHelpRequest(request) {
  if (!request) {
    return { ok: false, error: 'No request selected.' };
  }

  if (request.status === CANCELLED_STATUS) {
    return { ok: false, error: ALREADY_CANCELLED_MESSAGE };
  }

  if (request.status === 'Completed') {
    return {
      ok: false,
      error: 'A completed request cannot be cancelled.'
    };
  }

  const requestId = request._id || request.id;

  if (!requestId) {
    return { ok: false, error: 'No request ID available.' };
  }

  try {
    const response = await fetch(
      `${API_BASE}/api/help-requests/${encodeURIComponent(requestId)}/cancel`,
      { method: 'PATCH' }
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.success) {
      return {
        ok: false,
        error: data.message || 'Unable to cancel help request.'
      };
    }

    return {
      ok: true,
      message: data.message || CANCELLED_MESSAGE,
      request: data.request
    };
  } catch {
    return {
      ok: false,
      error: 'Could not connect to the server. Please try again.'
    };
  }
}
