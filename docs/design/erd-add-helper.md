# ERD: add a helper account

Story 28. An Administrator adds a helper account so that a new helper can take requests. The account is one `Helper`. After that helper accepts an open request, the request stores that helper's id.

`email` is unique. A second account with the same email is refused, and nothing new is saved. A new account starts with `role` `helper` and `isActive` true, so the helper can accept a pending request. A pending request has no `helperId`. Accepting it sets `helperId` to the helper's `_id` and sets `status` to Accepted.

```mermaid
erDiagram
  Helper |o--o{ HelpRequest : accepts
  Helper {
    ObjectId _id PK
    String name
    String email UK
    String role
    Boolean isActive
    Date createdAt
    Date updatedAt
  }
  HelpRequest {
    ObjectId _id PK
    ObjectId helperId FK
    String currentLocation
    String description
    String assistanceType
    String status
    Date createdAt
    Date updatedAt
  }
```

## What the entities store

- `Helper` is the account. `name` and `email` are required. `email` is stored in lowercase and cannot repeat. `role` is `helper`. `isActive` starts true. `createdAt` and `updatedAt` are set when the account is saved.
- `HelpRequest` is the request a helper can take. `currentLocation` and `assistanceType` are required. `description` can be empty. `status` starts as Pending. `helperId` stays empty until a helper accepts the request, and then it holds that `Helper`'s `_id`.

One helper can accept many requests. One request is accepted by one helper, or by none while it is still pending.

## Outcomes

- Add a new helper. The `helpers` collection gains one account with that name and email, `isActive` true, and the helper can accept a pending request.
- Add an email that already has an account. The unique `email` stops the save. The existing account is unchanged, and no second helper is created.
