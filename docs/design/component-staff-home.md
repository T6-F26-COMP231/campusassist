
# Component diagram: open the directory from Staff Home

Story 35. A Faculty Staff member opens the directory right away so that they can find colleagues quickly. Staff Home puts Directory first, and one button opens it.

The Home screen has a Staff Home card. Staff Home lists the staff buttons from `STAFF_HOME_ITEMS`, with Directory first and shown as the main button. Choosing Directory opens the Directory screen in one step, and the back arrow returns to Staff Home. The app is front end only here, and the Directory screen does not call a backend.

```mermaid
flowchart LR
  subgraph app["CampusAssist app (frontend)"]
    appjsx["App.jsx<br/>page state"]
    home["Home.jsx<br/>homeSections.js"]
    staff["StaffHome.jsx"]
    items["lib/staffHome.js<br/>STAFF_HOME_ITEMS"]
    directory["Directory.jsx"]
    barrier["Report Barrier screen"]
  end

  home -->|"staffHome: open Staff Home"| appjsx
  appjsx -->|"renders, with actions and onBack"| staff
  staff -->|"reads the buttons"| items
  staff -->|"actions.directory"| appjsx
  appjsx -->|"renders, with onBack"| directory
  directory -->|"onBack"| appjsx
  staff -->|"actions.reportBarrier"| appjsx
  appjsx -->|"renders"| barrier
```

## What the components do

- `Home.jsx` shows the Staff Home card from `homeSections.js`. Its `staffHome` action sets the page to `staff`.
- `App.jsx` keeps the current page. It renders `StaffHome` with an `actions` object and an `onBack`, and it renders `Directory` when the page is `directory`.
- `StaffHome.jsx` shows a button for each item in `STAFF_HOME_ITEMS`. Each button calls the action named in its item.
- `lib/staffHome.js` lists the buttons. Directory is first and has `primary: true`, so it is the main button. Report Barrier is the second button.
- `Directory.jsx` is the Directory screen. It says "Look up a colleague or a campus office." Searching for a colleague is Story 36.
- The Report Barrier screen is existing. Staff Home opens it, and its back arrow returns to Staff Home.

## Outcomes

- A Faculty Staff member opens Staff Home from Home and chooses Directory. The Directory screen opens in one step.
- The Faculty Staff member chooses the back arrow on Directory. Staff Home opens again.
- The Faculty Staff member chooses Report Barrier. The Report Barrier screen opens, and its back arrow returns to Staff Home.
