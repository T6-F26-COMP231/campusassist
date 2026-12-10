// Story 35: Faculty Staff start here. Each button opens its screen in one step.
export const STAFF_HOME_ITEMS = [
  {
    action: 'directory',
    label: 'Directory',
    hint: "Look up a colleague's office",
    primary: true,
  },
  {
    action: 'reportBarrier',
    label: 'Report Barrier',
    hint: 'A barrier near your classroom',
  },
];

export const STAFF_HOME_ACTIONS = STAFF_HOME_ITEMS.map((item) => item.action);

// Story 35: after a barrier report, the button returns to the screen that opened Report Barrier.
export function barrierReturn(from) {
  return from === 'staff'
    ? { page: 'staff', label: 'Back to Staff Home' }
    : { page: 'home', label: 'Back to home' };
}
