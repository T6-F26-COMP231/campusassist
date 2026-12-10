# ERD: faculty directory

Story 14. A Campus User looks up a faculty member's name so that the office location is shown. Each person is one `DirectoryEntry`. A name that has no entry shows no office.

`name` and `officeLocation` are required. A blank name is refused with "Enter the faculty member's name." A blank office is refused with "An entry without a location is not saved. Tell us the office location." `title` may be empty. `name` and `officeLocation` are stored with surrounding spaces removed.

```mermaid
erDiagram
  DirectoryEntry {
    ObjectId _id PK
    String name
    String title
    String officeLocation
    Date createdAt
    Date updatedAt
  }
```

## What the entity stores

- `DirectoryEntry` is one faculty office. `name` is the person a Campus User searches for. `officeLocation` is the office shown for that name. `title` is the role, and it can be empty. `createdAt` and `updatedAt` are set when the entry is saved.
- One published entry is Michelle Johnson, Librarian, office `L3-06`. Another is Mary Devine, Chairperson, office `C306`.

A search matches `name`. The office the user sees is that entry's `officeLocation`.

## Outcomes

- Search for Michelle Johnson. The directory has that entry, so the office shown is `L3-06`.
- Search for a name that has no entry. No `DirectoryEntry` matches, so no office is shown.
- Save an entry with a blank `name` or a blank `officeLocation`. The entry is not saved.
