
# Sequence diagram: an administrator updates a directory entry

Story 30. An Administrator updates the office location on a faculty directory entry so that office locations stay correct. The new location is saved on that entry, and the directory shows it from then on. An entry cannot be saved with an empty office location.

The Administrator picks the entry and enters the new office location. CampusAssist checks the location, saves it on that `DirectoryEntry`, and shows the updated entry. A Campus User or Faculty Staff member who searches for that name then sees the new office.

```mermaid
sequenceDiagram
  actor Admin as Administrator
  participant App as CampusAssist
  participant User as Campus User or Faculty Staff

  Admin->>App: Choose a directory entry and enter the new office location

  alt The office location is not empty
    App->>App: Save the new office location on that entry
    App-->>Admin: Show the updated entry
    User->>App: Search the directory for that name
    App-->>User: Show the new office location
  else The office location is empty
    App-->>Admin: An entry without a location is not saved. Tell us the office location.
    Note over App,User: The entry is not changed, and the directory still shows the old office
  end
```

## Paths

- The office location is filled in. The new location is saved on that entry, and the Administrator sees the updated entry. A later search for that name shows the new office.
- The office location is empty. The Administrator sees "An entry without a location is not saved. Tell us the office location." Nothing is saved, and the entry keeps its old office location.
