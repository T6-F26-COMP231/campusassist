# Class diagram: deactivate a helper account

Story 29. An Administrator deactivates a former helper. The helper shows as Inactive, and that helper can no longer accept a request.

The screen works with `active`. The saved account stores the same fact as `isActive`. `getHelpers` turns `isActive` into `active` for the list.

```mermaid
classDiagram
  class Helper {
    String name
    String email
    String role
    Boolean isActive
  }

  class HelperController {
    getHelpers()
    deactivateHelper()
  }

  class HelpRequestController {
    getPendingRequests()
    acceptHelpRequest()
  }

  class HelperList {
    loadHelperAccounts()
    deactivateHelperAccount()
    isActive()
    helperStatus()
    markInactive()
  }

  class DeactivateHelper {
    load the helper list
    deactivate one helper
  }

  HelperController --> Helper : reads and saves isActive
  HelpRequestController --> Helper : reads isActive before a request is accepted
  DeactivateHelper --> HelperList : uses
  HelperList --> HelperController : GET /api/helpers and PATCH /api/helpers/:id/deactivate
```

## What the classes do

- `DeactivateHelper` is the Administrator screen. It loads the accounts and asks before it deactivates one.
- `HelperList` calls the helper routes. After a successful deactivate, `markInactive` sets that account's `active` to false, and `helperStatus` shows Inactive.
- `HelperController.getHelpers` returns each account's name, email, and `active`. `deactivateHelper` sets `isActive` to false and saves the same `Helper`. An account that is already inactive is left as it was.
- `HelpRequestController` reads that `Helper` before it lists open requests or accepts one. An inactive helper is refused, and the request is not accepted.

## Outcomes

- Deactivate an active helper. `isActive` becomes false, and the list shows Inactive.
- Accept a request as that helper. The request stays unchanged, and the message is "This helper account is inactive or unavailable."
