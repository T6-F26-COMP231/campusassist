
# Activity diagram: update the request status

Story 20. An Authorized Helper updates the status of an accepted request to On the Way or Arrived so that the Campus User stays informed.

The helper chooses On the way or Arrived on the accepted request. On the Way can follow only Accepted, and Arrived can follow only On the Way. The new status is saved on the request, and the Campus User sees it on My Help Request Status.

```mermaid
flowchart TD
  start([Start]) --> choose[The helper chooses On the way or Arrived]
  choose --> next{Is it the next status after the current one?}
  next -->|Yes| saved[The status becomes On the Way or Arrived]
  saved --> shown[The helper sees the new status]
  shown --> user[The Campus User sees the new status on My Help Request Status]
  user --> stop([End])
  next -->|No| kept[The status stays as it was]
  kept --> why[The helper sees why the status was not updated]
  why --> stop
```

## Paths

- The status is Accepted and the helper chooses On the way. The status becomes On the Way, and the helper sees "Status is On the Way." The Campus User sees "Your helper is on the way."
- The status is On the Way and the helper chooses Arrived. The status becomes Arrived, and the helper sees "Status is Arrived." The Campus User sees "Your helper has arrived."
- The helper chooses Arrived while the status is Accepted. The status stays Accepted, and the helper sees "Choose On the way before Arrived."
- The helper chooses the status the request already has. The status stays as it was, and the helper sees "Status is already On the Way." or "Status is already Arrived."
- The request is not accepted yet. The status stays as it was, and the helper sees "Accept the request before updating the status."
- The request is Completed or Cancelled. The status stays as it was, and the helper sees "This request is closed, so the status cannot be updated."
- The request changed before the update was saved, or the helper account is inactive. Nothing is saved. The server refuses a changed request with "Request not found or status transition unavailable" and an inactive helper with "This helper account is inactive or unavailable."
