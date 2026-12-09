
# Class diagram: find a campus resource office

Story 15. A Campus User finds a campus resource office, such as the Bookstore, so that they can get the service they need. The Resource Offices screen lists each office with where it is and what service it gives.

The screen asks `loadResourceOffices` for the offices. `sortedOffices` puts them in alphabetical order, and `officesSummary` shows how many there are. An office is a plain object with `id`, `name`, `where`, and `services`. It is not saved by the app, and there is no backend for resource offices yet.

```mermaid
classDiagram
  class Office {
    String id
    String name
    String where
    String services
  }

  class resourceOffices {
    loadResourceOffices()
    sortedOffices()
    officesSummary()
  }

  class ResourceOffices {
    load the resource offices
    show each office
    try again
  }

  ResourceOffices --> resourceOffices : uses
  resourceOffices --> Office : lists
```

## What the classes do

- `ResourceOffices` is the Campus User screen. It loads the offices when it opens and shows each one with its name, where it is, and its services. It shows "Try again" when the offices cannot be loaded.
- `resourceOffices` holds the functions the screen uses. `loadResourceOffices` returns the offices, or an error. `sortedOffices` lists them alphabetically, ignoring capital letters, and leaves out an entry without a name. `officesSummary` gives text such as "2 resource offices".
- `Office` is one resource office. `where` and `services` are shown only when they are filled in.

## Outcomes

- The offices load. They are listed alphabetically, for example Bookstore before Student HUB, with a count such as "2 resource offices".
- There are no offices. The screen shows "No resource offices are listed yet."
- The offices cannot be loaded. The screen shows "The resource offices cannot be shown. Listing resource offices is not available yet." and a "Try again" button.
