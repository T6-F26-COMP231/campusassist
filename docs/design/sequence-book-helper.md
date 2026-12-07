# Sequence diagram: book a helper for a future date and time

Story 39. A Campus User books an in-person helper for a future date and time, for example for an exam or a first class. CampusAssist checks the booking, assigns a helper who is free at that time, and shows the booking with that helper's name.

The Campus User fills in the meeting place, date, time, and optional details. The server checks them, finds a free helper, and saves the booking. The confirmation shows what the server saved.

```mermaid
sequenceDiagram
  actor user as Campus User
  participant app as App.jsx
  participant page as BookHelper.jsx
  participant lib as lib/bookings.js
  participant api as Express API<br/>bookingRoutes → createBooking
  participant helper as Helper model
  participant booking as Booking model

  user->>app: Choose Book a Helper on Home
  app-->>user: Show the BookHelper form
  user->>page: Enter place, date, time, details and press Book helper
  page->>lib: buildBooking(fields)
  lib-->>page: booking, or a message for each empty required field

  alt A required field is empty
    page-->>user: Show the list of problems
  else Every required field is filled
    page->>lib: saveBooking(booking)
    lib->>api: POST /api/bookings (JSON)

    alt Place, date, or time is not valid
      api-->>lib: 400 with a message
    else Date and time are not in the future (America/Toronto)
      api-->>lib: 400 "Choose a future date and time."
    else The booking is valid
      api->>helper: find({ isActive: { $ne: false } }) sorted by _id
      helper-->>api: active helpers

      loop Each active helper, until one is booked
        api->>booking: exists({ helperId, date, time })
        booking-->>api: a booking, or none
        opt The helper has no booking at that date and time
          api->>booking: create(details, helperId, assignmentStatus "Assigned")
          alt Saved
            booking-->>api: saved booking
          else Duplicate key error 11000
            booking-->>api: error, so try the next helper
          end
        end
      end

      alt A helper was booked
        api-->>lib: 201 with the booking and helper.name
      else No helper is free
        api-->>lib: 409 "No helpers are available at the selected date and time."
      end
    end

    lib-->>page: ok with the booking, or an error message

    alt Booking saved
      page->>app: onSaved(booking)
      page-->>user: Show Booking saved with date, time, place, and assigned helper
    else Booking not saved
      page-->>user: Show the error message
    end
  end
```

## What happens

- The Campus User opens Book a Helper from Home and fills in the meeting place, date, time, and optional details. The form will not send until the required fields are filled.
- The server checks the place, date, and time, and rejects a date and time that are not in the future.
- The server tries each active helper in turn and books the first one who has no booking at that date and time. A unique index stops two bookings from taking the same helper and time.
- The confirmation shows the booking the server saved, including the assigned helper. The app keeps the booking so My Bookings can list it.

## Outcomes

- A helper is free. The booking is saved as Assigned, the API returns 201, and the screen shows Booking saved with the helper's name.
- No helper is free. The API returns 409 and no booking is saved. The Campus User is asked to choose another time.
- A required field is empty, or the place, date, or time is not valid. Nothing is saved, and the screen shows what to fix.
- The date and time are not in the future. The API returns 400 and nothing is saved.
- Any other server error returns 500 "Unable to save helper booking."
