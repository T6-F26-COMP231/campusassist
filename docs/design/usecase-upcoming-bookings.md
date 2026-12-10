# Use case diagram: see upcoming bookings

Story 42. A Campus User opens My Bookings to see when and where a helper will meet them.

One booking shows the date, time, meeting place, and the assigned helper. No bookings shows "No upcoming bookings".

```mermaid
flowchart LR
  user((Campus User))

  subgraph app["CampusAssist"]
    see([See upcoming bookings])
    one([Show the date, time, place, and helper])
    none([Show No upcoming bookings])
  end

  user --- see
  see -->|the user has a booking| one
  see -->|the user has no bookings| none
```

## What the cases do

- `See upcoming bookings` is My Bookings. The Campus User opens it from Home.
- `Show the date, time, place, and helper` runs when that user has a booking. The page lists the booking's date, time, meeting place, and the helper assigned to it.
- `Show No upcoming bookings` runs when that user has no bookings. The page shows "No upcoming bookings".

## Outcomes

- The user has one booking. My Bookings shows its date, time, place, and helper.
- The user has no bookings. My Bookings shows "No upcoming bookings".
