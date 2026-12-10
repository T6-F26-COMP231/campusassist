# ERD: helper bookings

Story 39, task #267. A Campus User books in-person help for a future date and time. This diagram reflects the current Booking and Helper models, including helper assignment from Story 40 and cancellation from Story 43.

```mermaid
erDiagram
  Helper |o--o{ Booking : assigned_to

  Helper {
    ObjectId _id PK
    String name
    String email UK
    String role
    Boolean isActive
    Date createdAt
    Date updatedAt
  }

  Booking {
    ObjectId _id PK
    String meetingPlace
    String date
    String time
    String description
    ObjectId helperId FK
    String assignmentStatus
    String status
    Date cancelledAt
    Date createdAt
    Date updatedAt
  }
```

## What the entities store

- `Helper` stores the helper account. `name` and `email` are required. Email is unique and stored in lowercase. `role` defaults to `helper`, and `isActive` defaults to true.
- `Booking` stores the planned meeting. `meetingPlace`, `date`, and `time` are required. The date is a calendar date in `YYYY-MM-DD` format, and the time is in `HH:MM` format. `description` is optional and defaults to an empty string.
- `helperId` references `Helper._id` and defaults to null. `assignmentStatus` allows `Pending` or `Assigned` and defaults to `Pending`.
- `status` allows `Booked`, `Active`, or `Cancelled` and defaults to `Booked`. `cancelledAt` is an optional date that defaults to null.
- Both entities have automatically maintained `createdAt` and `updatedAt` timestamps.

## Relationship

One helper can be assigned to zero or many bookings. A booking references zero or one helper.

The optional relationship reflects the stored model: `helperId` can be null, including after cancellation. The current booking-creation controller assigns an available helper before saving; if none is available, it returns an error without creating a booking.

The current Booking model has no Campus User reference. No stored relationship to a user account is shown.

`FK` identifies a Mongoose reference; it does not mean MongoDB enforces a relational foreign-key constraint.

## Constraints and booking behaviour

- The model validates date and time formats. The booking controller additionally rejects a date and time that is not in the future, using the America/Toronto campus time zone.
- A compound unique index covers `helperId`, `date`, and `time` when `helperId` is an ObjectId. A helper cannot have two bookings at the same date and start time.
- This index prevents identical start-time assignments; it does not check overlapping durations.
- Cancellation retains the booking, sets `status` to `Cancelled`, records `cancelledAt`, and clears `helperId` to release the reserved slot.

## Sources

- `backend/models/Booking.js`
- `backend/models/Helper.js`
- `backend/controllers/bookingController.js`