# Sequence diagram: a helper messages the user

Story 21. An Authorized Helper messages the Campus User on an accepted request so they can confirm where to meet. The message is saved on that request and appears for the user. After the request is completed, the message cannot be sent.

The helper sends the message with `POST /api/help-requests/:id/messages`. My Help Request Status loads the conversation with `GET /api/help-requests/:id/messages`.

```mermaid
sequenceDiagram
  participant Helper as Authorized Helper
  participant App as CampusAssist
  participant User as Campus User

  alt The request is Accepted, On the Way, or Arrived
    Helper->>App: Send a message to the user
    App->>App: Save the message on that request
    App-->>Helper: Message sent.
    App-->>User: The message appears on My Help Request Status
  else The request is Completed
    Helper->>App: Send a message to the user
    App-->>Helper: This request is closed, so messages can no longer be sent.
    Note over App,User: The message is not saved and does not appear for the user
  end
```

## Paths

- The request is Accepted, On the Way, or Arrived. The helper's message is saved, the helper sees "Message sent.", and the Campus User sees that message on My Help Request Status.
- The request is Completed. The helper sees "This request is closed, so messages can no longer be sent." Nothing is saved, and no new message appears for the user. A cancelled request uses this same refusal.
