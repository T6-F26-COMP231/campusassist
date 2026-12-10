
# Use case diagram: all user roles

Story 28. CampusAssist has five user roles. An Administrator adds a helper account so that a new helper can take requests.

Campus Users use the app regularly to get around campus and ask for help. Authorized Helpers respond to those requests. Administrators manage helper accounts, barrier reports, and the directory. Visitors use the app with no account when they arrive on campus. Story 34 adds the Visitor cases for requesting help with a location and checking that request's status. Story 36 adds the result of a Faculty Staff lookup: the colleague's office. Faculty Staff look up offices and report a barrier.

```mermaid
flowchart LR
  campus((Campus User))
  helper((Authorized Helper))
  admin((Administrator))
  visitor((Visitor))
  staff((Faculty Staff))

  campus --- request([Request in-person help])
  campus --- status([See help request status])
  campus --- book([Book a helper])
  campus --- bookings([See upcoming bookings])
  campus --- search([Search for a location])
  campus --- directions([Get directions])
  campus --- barrier([Report a barrier])
  campus --- office([Look up a faculty office])

  helper --- open([See open requests])
  helper --- accept([Accept a request])
  helper --- update([Update status])
  helper --- message([Message the user])
  helper --- complete([Mark a request complete])
  helper --- schedule([See assigned bookings])

  admin --- add([Add a helper account])
  admin --- deactivate([Deactivate a helper account])
  admin --- reports([Review barrier reports])
  admin --- entry([Update a directory entry])

  visitor --- guest([Request help without an account])
  visitor --- guestStatus([Check request status without an account])
  visitor --- search
  visitor --- entrance([Find an accessible entrance])
  visitor --- event([Find an event room])
  guest --> listed([The request appears in the helpers' open list])

  staff --- colleague([Look up a colleague's office])
colleague --> found([The colleague's office appears in the results])
  staff --- directory([Open the directory])
  staff --- barrier
```

## What each role does

- A Campus User requests in-person help, checks the request status, books a helper, sees upcoming bookings, searches for a location, gets directions, reports a barrier, and looks up a faculty office.
- An Authorized Helper sees open requests, accepts one, updates the status, messages the user, marks the request complete, and sees the bookings assigned to them.
- An Administrator adds a helper account, deactivates a helper account, reviews barrier reports, and updates a directory entry. Add a helper account saves the name and email. An email that already has an account is refused.
- A Visitor requests in-person help without an account. The request includes a location and appears in the helpers' open list. The Visitor then checks that request's status without an account. A Visitor also searches for a location, finds an accessible entrance, and finds an event room.
- A Faculty Staff member looks up a colleague's office, opens the directory, and reports a barrier.

Search for a location is shared by the Campus User and the Visitor. Report a barrier is shared by the Campus User and Faculty Staff.

## Outcomes

- Add a new helper account. The account is saved, the helper appears for the Administrator, and that helper can accept an open request.
- Add an email that already has an account. The account is refused, and no second helper is saved.
- Story 34: send a guest request with a location. The request is saved without an account and appears in the helpers' open list.
- Story 34: check that request's status without an account. The guest sees the status.
- Story 36: look up a colleague by name. The colleague's office appears in the results.
- Story 36: look up a name nobody has. The page shows "No colleagues were found." and no office.
