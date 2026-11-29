// Story 35: Faculty Staff start here. Each button opens its screen in one step.
export const STAFF_HOME_ITEMS = [
  {
    action: 'directory',
    label: 'Directory',
    hint: 'Find a colleague or a campus office',
    primary: true,
  },
  {
    action: 'reportBarrier',
    label: 'Report Barrier',
    hint: 'A barrier near your classroom',
  },
];

export const STAFF_HOME_ACTIONS = STAFF_HOME_ITEMS.map((item) => item.action);
