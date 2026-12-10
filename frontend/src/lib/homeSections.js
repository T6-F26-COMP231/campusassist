// The starting point of the app: every feature, grouped by what the person wants to do.
// `label` is the button name. `hint` is the line under it. `action` is the screen it opens.
export const HOME_SECTIONS = [
  {
    id: 'help',
    title: 'Get help',
    items: [
      {
        action: 'requestHelp',
        label: 'Request In-Person Help',
        hint: 'A volunteer walks with you to your destination',
        primary: true,
      },
      {
        action: 'requestStatus',
        label: 'My Help Request Status',
        hint: 'See how your request is going',
      },
      {
        action: 'guest',
        label: 'Request Help as a Guest',
        hint: 'A volunteer guides you, with no account',
      },
      {
        action: 'bookHelper',
        label: 'Book a Helper',
        hint: 'Arrange help for a later date and time',
      },
      {
        action: 'myBookings',
        label: 'My Bookings',
        hint: 'Cancel a booking you no longer need',
      },
    ],
  },
  {
    id: 'navigate',
    title: 'Find your way',
    items: [
      {
        action: 'getDirections',
        label: 'Get Step-by-Step Directions',
        hint: 'Walking directions with a map',
      },
      {
        action: 'searchLocation',
        label: 'Search Location',
        hint: 'Find a place by name',
      },
      {
        action: 'directory',
        label: 'Faculty Directory',
        hint: "Find a faculty member's office",
      },
      {
        action: 'offices',
        label: 'Resource Offices',
        hint: 'Find the Bookstore and other offices',
      },
      {
        action: 'searchEvent',
        label: 'Find an Event',
        hint: 'The room for an event you are attending',
      },
      {
        action: 'facilities',
        label: 'Find Accessible Facilities',
        hint: 'Elevators, accessible washrooms and more',
      },
      {
        action: 'entrances',
        label: 'Find Accessible Entrances',
        hint: 'Ramps and automatic doors for each building',
      },
      {
        action: 'features',
        label: 'Check Destination Accessibility',
        hint: 'See what a place offers before you go',
      },
    ],
  },
  {
    id: 'visitor',
    title: 'Visiting campus',
    items: [
      {
        action: 'visitor',
        label: 'Visitor Home',
        hint: 'Find a place without an account',
      },
    ],
  },
  {
    id: 'report',
    title: 'Report a problem',
    items: [
      {
        action: 'reportBarrier',
        label: 'Report Barrier',
        hint: 'A broken elevator or a blocked path, with its location',
      },
    ],
  },
  {
    id: 'staff',
    title: 'Volunteers and staff',
    items: [
      {
        action: 'staffHome',
        label: 'Staff Home',
        hint: 'Directory and classroom barrier reports',
      },
      {
        action: 'openRequests',
        label: 'View Open Requests (Volunteer)',
        hint: 'Accept a request from someone near you',
      },
      {
        action: 'helperSchedule',
        label: 'My Schedule (Helper)',
        hint: 'See when and where to meet each user',
      },
      {
        action: 'colleague',
        label: 'Find a Colleague (Staff)',
        hint: "Look up a colleague's office",
      },
      {
        action: 'admin',
        label: 'Administrator',
        hint: 'Review barrier reports',
      },
    ],
  },
];

export const HOME_ITEMS = HOME_SECTIONS.flatMap((section) => section.items);
export const HOME_ACTIONS = HOME_ITEMS.map((item) => item.action);
