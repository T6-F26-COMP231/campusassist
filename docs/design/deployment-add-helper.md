# Deployment diagram: add a helper account

Story 28. An Administrator adds a helper account so that a new helper can take requests.

The Administrator uses the CampusAssist app in a web browser. The app is served from Netlify and calls the backend API. The API saves the helper in MongoDB.

```mermaid
flowchart LR
  subgraph client["Administrator's device"]
    subgraph browser["Web browser"]
      spa["CampusAssist app<br/>Add Helper screen"]
    end
  end

  subgraph netlify["Netlify"]
    dist["Built frontend<br/>frontend/dist"]
  end

  subgraph backend["Backend host"]
    subgraph node["Node.js"]
      api["Express API<br/>helperRoutes · HelperController"]
    end
  end

  subgraph dbhost["MongoDB"]
    db[("helpers collection<br/>unique email")]
  end

  dist -->|"HTTPS: load the app"| spa
  spa -->|"HTTPS: POST /api/helpers"| api
  api -->|"MongoDB protocol: findOne, create"| db
```

## What the nodes do

- The browser runs the app. The Add Helper screen checks the name and email, then sends them to `/api/helpers` at the address in `VITE_API_URL`.
- Netlify serves the built frontend. It does not handle helper data.
- The backend host runs the Express API on Node.js. `HelperController.createHelper` checks the name and email again, looks for an existing helper with that email, and saves the new one. The repository does not say which provider hosts the backend.
- MongoDB stores the helpers. A unique index on `email` stops two accounts from sharing an email.

## Outcomes

- New email. The helper is saved with role `helper` and `isActive` true, the API returns 201, and the screen shows "Helper added". The helper is available to accept requests straight away.
- Email already in use. The API returns 409 and nothing is saved.
- Missing or invalid name or email. The API returns 400 and nothing is saved.

## Access

The app has no login, and `POST /api/helpers` has no authentication. "Administrator" is a screen in the app, not a role the server checks.
