
# Activity diagram: cancel a booking

Story 43. A Campus User cancels a booking so that a helper does not come when they no longer need help. The booking is saved as Cancelled, and its helper is free again for that date and time.

The Campus User chooses Cancel booking on My Bookings. A booking can be cancelled only if it is not already Cancelled and has not started. The helper is released, and the booking leaves the helper's schedule.

```mermaid
flowchart TD
  start([Start]) --> choose[The Campus User chooses Cancel booking on My Bookings]
  choose --> cancelled{Is the booking already cancelled?}
  cancelled -->|Yes| same[The booking stays Cancelled]
  same --> said[The page says the booking is already cancelled]
  said --> stop([End])
  cancelled -->|No| started{Has the booking already started?}
  started -->|Yes| kept[The booking stays as it was]
  kept --> late[The page says the booking has already started]
  late --> stop
  started -->|No| saved[The booking status becomes Cancelled]
  saved --> free[The assigned helper is released for that date and time]
  free --> schedule[The booking leaves the helper's schedule]
  schedule --> show[My Bookings shows the booking as Cancelled]
  show --> stop
```

## Paths

- The booking has not started and is not cancelled. Its status becomes Cancelled, and the page says "This booking is cancelled." The helper is cleared from the booking, so that helper is free at that date and time and no longer sees the booking. The booking is not counted as upcoming and appears after the upcoming bookings.
- The booking is already cancelled. Nothing changes, and the page says "This booking is already cancelled."
- The booking has already started. It is not cancelled, and the server says "This booking has already started and cannot be cancelled."
