
# Sequence diagram: cancel a help request

Story 9. A Campus User cancels their help request so that a helper does not come when they no longer need one. The request is saved as Cancelled, and the Campus User sees that it was cancelled. A helper who is working on that request sees the cancellation, and a cancelled request is not offered to helpers again.

The Campus User chooses Cancel request on My Help Request Status. The server cancels the request only while it is Pending, Accepted, On the Way, or Arrived. A request that is already Cancelled or Completed is refused.

```mermaid
sequenceDiagram
  actor user as Campus User
  participant page as RequestStatus.jsx
  participant lib as lib/cancelRequest.js
  participant api as Express API<br/>helpRequestRoutes → cancelHelpRequest
  participant request as HelpRequest model
  participant helperPage as AcceptRequest.jsx<br/>(Authorized Helper)

  user->>page: Press Cancel request
  page->>lib: cancelHelpRequest(request)

  alt The request is already Cancelled
    lib-->>page: error "This request is already cancelled."
  else The request is Completed
    lib-->>page: error "A completed request cannot be cancelled."
  else The request can be cancelled
    lib->>api: PATCH /api/help-requests/:id/cancel

    alt The id is not valid
      api-->>lib: 400 "Invalid help request ID."
    else The id is valid
      api->>request: findOneAndUpdate({ _id, status in Pending, Accepted, On the Way, Arrived }, status "Cancelled")

      alt A request was updated
        request-->>api: cancelled request
        api-->>lib: 200 "Help request cancelled successfully."
      else No request was updated
        api->>request: findById(id)
        request-->>api: the request, or none

        alt No request has that id
          api-->>lib: 404 "Help request not found."
        else The request is already Cancelled
          api-->>lib: 409 "This request is already cancelled."
        else The request is Completed
          api-->>lib: 409 "A completed request cannot be cancelled."
        else Any other status
          api-->>lib: 409 "This request cannot be cancelled in its current status."
        end
      end
    end

    lib-->>page: ok with the cancelled request, or an error message

    alt Request cancelled
      page-->>user: Show "Your request was cancelled." and remove Cancel request
    else Request not cancelled
      page-->>user: Show the error message
    end
  end

  loop While a helper has the request open
    helperPage->>api: GET /api/help-requests/:id/status
    api-->>helperPage: the request and its status
    opt The status is Cancelled
      helperPage-->>helperPage: Show the cancellation and stop work on the request
    end
  end
```

## What happens

- The Campus User opens My Help Request Status and chooses Cancel request. The button is shown only while the request is not Completed or Cancelled.
- The page checks the status first. An already Cancelled or Completed request is refused without a call to the server.
- The server updates the request to Cancelled in one step, and only if its status is Pending, Accepted, On the Way, or Arrived. A request cannot be cancelled twice, and a cancel cannot undo a Completed request.
- When nothing was updated, the server looks the request up again to say why: not found, already cancelled, completed, or another status.
- A helper who has accepted the request checks its status on their screen. When the status is Cancelled, the helper sees the cancellation. A Cancelled request is no longer Pending, so it is not in the open requests, and it cannot be accepted.

## Outcomes

- The request is Pending, Accepted, On the Way, or Arrived. It is saved as Cancelled, the API returns 200 "Help request cancelled successfully.", and the screen shows "Your request was cancelled."
- The request is already Cancelled. Nothing changes, and the screen shows "This request is already cancelled."
- The request is Completed. Nothing changes, and the screen shows "A completed request cannot be cancelled."
- The id is not valid. The API returns 400 and nothing changes. No request has that id. The API returns 404 "Help request not found."
- The server cannot be reached, so the screen shows "Could not connect to the server. Please try again." Any other server error returns 500 "Unable to cancel help request."
