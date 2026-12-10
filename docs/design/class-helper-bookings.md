# Class diagram: helper bookings

Story 41, task #290. An Authorized Helper views assigned bookings to know when and where to meet each user.

These are logical responsibilities: the React screen and JavaScript modules are shown as classes for the diagram.

```mermaid
classDiagram
  class HelperSchedule {
    load bookings on opening
    retry()
    display date time and meeting place
  }

  class HelperScheduleClient {
    loadHelperBookings(helperId)
    scheduleBookings(bookings)
    scheduleSummary(count)
  }

  class BookingController {
    listHelperBookings(req, res)
    cancelBooking(req, res)
  }

  class Booking {
    ObjectId _id
    String meetingPlace
    String date
    String time
    String description
    ObjectId helperId
    String assignmentStatus
    String status
    Date cancelledAt
    Date createdAt
    Date updatedAt
  }

  class Helper {
    ObjectId _id
    String name
    String email
    String role
    Boolean isActive
    Date createdAt
    Date updatedAt
  }

  HelperSchedule --> HelperScheduleClient : loads and prepares bookings
  HelperScheduleClient --> BookingController : GET /api/bookings with helperId
  BookingController --> Booking : queries or cancels
  Helper "0..1" <-- "0..*" Booking : helperId references
```

## What the classes do

- `HelperSchedule` is the My Schedule screen. It loads bookings when opened and offers Try again after a loading error. Each result shows its date, time, meeting place, and details, or "No details" when none were provided.
- `HelperScheduleClient` represents `frontend/src/lib/helperSchedule.js`. `loadHelperBookings` requests bookings using the helper ID. `scheduleBookings` removes entries marked Cancelled and sorts by date and time without changing the original list. `scheduleSummary` produces the displayed count.
- `BookingController.listHelperBookings` validates the helper ID, queries Booking for that helper, excludes records whose lifecycle status is Cancelled, and sorts by date and time.
- `Booking` stores the meeting and assignment. Its optional `helperId` references `Helper._id`.
- `Helper` stores the helper account. The schedule endpoint queries Booking by helper ID; it does not load Helper or verify authentication.

## Schedule response

The endpoint returns `id`, `date`, `time`, `meetingPlace`, `description`, and `status`.

The response's `status` comes from `assignmentStatus`, defaulting to Assigned. It is distinct from the stored Booking lifecycle `status`, which is used to exclude cancelled records before building the response.

## Cancellation behaviour

`cancelBooking` retains the booking, sets its lifecycle status to Cancelled, records cancelledAt, and clears helperId. The booking is therefore absent from subsequent schedule requests.

The screen does not poll automatically. An already-open schedule can retain its previous results until it is reopened or reloaded.

## Current limits

- The helper ID comes from `VITE_HELPER_ID` as a temporary identity until authentication is implemented.
- A missing helper ID produces "No helper account is selected."
- An empty schedule shows "No bookings are assigned to you yet."
- Sorting by date and time does not itself remove past bookings.
- The schedule screen uses `GET /api/bookings?helperId=...`. The separate `/api/bookings/helper/:helperId` route is not the route used by this screen.

## Sources

- `frontend/src/pages/HelperSchedule.jsx`
- `frontend/src/lib/helperSchedule.js`
- `backend/routes/bookingRoutes.js`
- `backend/controllers/bookingController.js`
- `backend/models/Booking.js`
- `backend/models/Helper.js`