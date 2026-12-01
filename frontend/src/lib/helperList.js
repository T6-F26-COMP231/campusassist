// Story 29: the helper list where an Administrator deactivates a former helper.
// A helper is { id, name, email, active }.
export const LIST_NOT_CONNECTED_MESSAGE =
  'Helper accounts cannot be shown. Listing helper accounts is not available yet.';
export const DEACTIVATE_NOT_CONNECTED_MESSAGE =
  'The helper was not deactivated. Deactivating helper accounts is not available yet.';
export const DEACTIVATE_FAILED_MESSAGE = 'The helper could not be deactivated.';
export const NO_HELPERS_MESSAGE = 'No helper accounts yet.';

export const isActive = (helper) => helper?.active !== false;

export const helperStatus = (helper) => (isActive(helper) ? 'Active' : 'Inactive');

// Returns the list with one helper marked inactive. The list that was passed in is not changed.
export const markInactive = (helpers, helperId) =>
  helpers.map((helper) => (helper.id === helperId ? { ...helper, active: false } : helper));

const API_BASE = (
  import.meta.env?.VITE_API_URL || 'http://localhost:5000'
).replace(/\/$/, '');

// Story 29 (#263): Load helper accounts from MongoDB.
export async function loadHelperAccounts() {
  try {
    const response = await fetch(`${API_BASE}/api/helpers`);
    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.success) {
      return {
        ok: false,
        error: data.message || 'Unable to load helper accounts.'
      };
    }

    return {
      ok: true,
      helpers: data.helpers ?? []
    };
  } catch {
    return {
      ok: false,
      error: 'Could not connect to the server. Please try again.'
    };
  }
}

// Story 29 (#263 and #264): Deactivate a helper.
export async function deactivateHelperAccount(helperId) {
  if (!helperId) {
    return {
      ok: false,
      error: 'No helper account selected.'
    };
  }

  try {
    const response = await fetch(
      `${API_BASE}/api/helpers/${encodeURIComponent(helperId)}/deactivate`,
      { method: 'PATCH' }
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.success) {
      return {
        ok: false,
        error: data.message || DEACTIVATE_FAILED_MESSAGE
      };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Could not connect to the server. Please try again.'
    };
  }
}
