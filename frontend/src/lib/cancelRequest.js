// Story 9 (#297): the Campus User cancels a help request from My Help Request Status.
// The saved record is not changed here. The screen shows the request as cancelled.
export const CANCELLED_STATUS = 'Cancelled';
export const CANCELLED_MESSAGE = 'Your request was cancelled.';
export const ALREADY_CANCELLED_MESSAGE = 'This request is already cancelled.';

export function cancelHelpRequest(request) {
  if (!request) {
    return { ok: false, error: 'No request selected.' };
  }
  if (request.status === CANCELLED_STATUS) {
    return { ok: false, error: ALREADY_CANCELLED_MESSAGE };
  }
  return {
    ok: true,
    message: CANCELLED_MESSAGE,
    request: { ...request, status: CANCELLED_STATUS },
  };
}
