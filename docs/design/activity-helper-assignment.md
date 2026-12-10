# Activity diagram: assign a helper to a booking

Story 40. A Campus User books an in-person helper for a future date and time. CampusAssist assigns a helper who is free at that time. When no helper is free, the Campus User is asked to choose another time.

The Campus User chooses the date, time, and meeting place, and chooses another time when asked. CampusAssist checks who is free, assigns the helper, and shows that helper on the booking.

```mermaid
flowchart TD
  start([Start]) --> choose[Campus User chooses a date, time, and meeting place]
  choose --> free{Is a helper free at that time?}
  free -->|Yes| assign[Assign that helper to the booking]
  assign --> show[The booking shows the assigned helper]
  show --> stop([End])
  free -->|No| ask[Ask the Campus User to choose another time]
  ask --> choose
```

## Paths

- A helper is free at the chosen time. That helper is assigned, and the booking shows the assigned helper.
- No helper is free at the chosen time. The booking stays unassigned, and the Campus User is asked to choose another time. The check runs again for the new time.
