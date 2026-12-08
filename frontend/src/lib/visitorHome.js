// Story 31: the Visitor's starting point. A Visitor needs no account.
// `label` is the button name. `hint` is the line under it. `action` is the screen it opens.
export const VISITOR_ITEMS = [
  {
    action: 'getDirections',
    label: 'Get Step-by-Step Directions',
    hint: 'Walking directions with a map',
    primary: true,
  },
  {
    action: 'facilities',
    label: 'Find Accessible Facilities',
    hint: 'Elevators, accessible washrooms and more',
  },
];

export const VISITOR_ACTIONS = VISITOR_ITEMS.map((item) => item.action);
