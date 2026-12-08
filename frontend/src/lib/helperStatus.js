// Story 20 (#306): the helper updates the status shown on this request.
// The saved request is not changed here.
export const ON_THE_WAY_STATUS = 'On the Way';
export const ARRIVED_STATUS = 'Arrived';
export const ON_THE_WAY_MESSAGE = 'Status is On the Way.';
export const ARRIVED_MESSAGE = 'Status is Arrived.';
export const ACCEPT_FIRST_MESSAGE = 'Accept the request before updating the status.';
export const ARRIVED_TOO_SOON_MESSAGE = 'Choose On the way before Arrived.';
export const ALREADY_ON_THE_WAY_MESSAGE = 'Status is already On the Way.';
export const ALREADY_ARRIVED_MESSAGE = 'Status is already Arrived.';
export const CLOSED_STATUS_MESSAGE = 'This request is closed, so the status cannot be updated.';

export function updateHelperStatus(status, next) {
  if (status === 'Completed' || status === 'Cancelled') {
    return { ok: false, error: CLOSED_STATUS_MESSAGE };
  }

  if (next === ON_THE_WAY_STATUS) {
    if (status === ON_THE_WAY_STATUS) {
      return { ok: false, error: ALREADY_ON_THE_WAY_MESSAGE };
    }
    if (status !== 'Accepted') {
      return { ok: false, error: ACCEPT_FIRST_MESSAGE };
    }
    return { ok: true, message: ON_THE_WAY_MESSAGE, status: ON_THE_WAY_STATUS };
  }

  if (next === ARRIVED_STATUS) {
    if (status === ARRIVED_STATUS) {
      return { ok: false, error: ALREADY_ARRIVED_MESSAGE };
    }
    if (status === 'Accepted') {
      return { ok: false, error: ARRIVED_TOO_SOON_MESSAGE };
    }
    if (status !== ON_THE_WAY_STATUS) {
      return { ok: false, error: ACCEPT_FIRST_MESSAGE };
    }
    return { ok: true, message: ARRIVED_MESSAGE, status: ARRIVED_STATUS };
  }

  return { ok: false, error: ACCEPT_FIRST_MESSAGE };
}
