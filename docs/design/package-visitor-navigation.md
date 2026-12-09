# Package diagram: Visitor navigation

Story 31 — Issue #342. A Visitor searches for a location and gets directions without creating an account.

This diagram groups the relevant modules into packages. Dashed arrows show dependencies. The packages are logical groups within the existing frontend and backend folders.

```mermaid
flowchart TB
  subgraph frontend["Frontend"]
    app["Application navigation package: App.jsx"]
    pages["Visitor pages package: VisitorHome, SearchLocation, StepByStepDirections"]
    components["Shared components package: AppHeader, RouteMap"]
    search["Location search package: locations.js"]
    navigation["Directions package: routes.js, routeSummary.js"]
    maps["Map data package: mapPlaces.js, walkMap.js"]
    visitor["Visitor menu package: visitorHome.js"]
    barriers["Approved barrier client package: approvedBarriers.js"]

    app -.-> pages
    pages -.-> components
    pages -.-> search
    pages -.-> visitor
    pages -.-> navigation
    pages -.-> barriers
    navigation -.-> maps
  end

  backend["Backend barrier API package: /api/barrier-reports/approved"]
  barriers -.-> backend
```

## Package responsibilities

- **Application navigation:** `App.jsx` opens the Visitor home and directions screens through callbacks.
- **Visitor pages:** `VisitorHome.jsx` provides location search and buttons for directions and accessible facilities. `StepByStepDirections.jsx` displays route choices, directions, and a map.
- **Shared components:** `AppHeader` provides the page header. `RouteMap` displays the calculated route.
- **Location search:** `locations.js` searches the local `LOCATIONS` list by name without requiring an account.
- **Visitor menu:** `visitorHome.js` defines the Visitor home buttons.
- **Directions:** `routes.js` calculates routes locally using map data. `routeSummary.js` formats route information.
- **Map data:** `mapPlaces.js` supplies places and connectors. `walkMap.js` supplies walkable floor areas.
- **Approved barrier client:** `approvedBarriers.js` requests approved barrier locations from the backend. The directions page passes matched blocked place IDs to the local route calculation.
- **Backend barrier API:** supplies approved barrier reports. It is a data dependency of directions, not the route calculation engine.

## Visitor access

Location search and directions do not require an account in the inspected Visitor flow.

Story 31 also requires a sign-in prompt when a Visitor opens an account-only feature, such as messaging a helper. That behaviour belongs to task #345. It is a requirement, not an implemented dependency confirmed by this diagram.

## Scope and limitations

- Location search currently uses a local list rather than the backend locations API.
- Directions are calculated in the frontend rather than through `/api/routes`.
- If approved barriers cannot be loaded, the directions page displays an error.
- This diagram documents package dependencies; it does not change application behaviour.