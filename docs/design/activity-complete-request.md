# Activity diagram: mark a request complete

Story 22. An Authorized Helper marks a request complete so that it closes and the helper can take another one.

The helper chooses Mark Complete on the accepted request. The status can become Completed only from Arrived. Arrived follows On the Way, and On the Way follows Accepted. A completed request leaves the helper's active list, and the helper can accept a new open request.

```mermaid
flowchart TD
  start([Start]) --> arrived{Is the status Arrived?}
  arrived -->|Yes| mark[The helper chooses Mark Complete]
  mark --> saved[The status becomes Completed]
  saved --> leave[The request leaves the helper's active list]
  leave --> next[The helper can accept a new open request]
  next --> stop([End])
  arrived -->|No| kept[The status stays as it was]
  kept --> stop
```

## Paths

- The status is Arrived. Mark Complete saves Completed. The page says "Request marked as complete." The request is no longer an open request, and the helper can accept a new one.
- The status is not Arrived. Mark Complete is refused. The page says "Request not found or status transition unavailable." The request stays on the helper's list.
