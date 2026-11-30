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

// Stands in until there is a backend to list helpers. It never makes up helpers.
export async function loadHelperAccounts() {
  return { ok: false, error: LIST_NOT_CONNECTED_MESSAGE };
}

// Stands in until the button is connected to the backend (#263). It never reports success.
export async function deactivateHelperAccount() {
  return { ok: false, error: DEACTIVATE_NOT_CONNECTED_MESSAGE };
}
