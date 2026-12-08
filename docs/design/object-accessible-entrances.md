# Object diagram: accessible entrances

Story 33. A Visitor looks for the nearest accessible entrance. The list shows accessible entrances only, and the closest one is first.

These are sample entrance records for one visit. The step entrance is nearer than the others, and it is left off the list because `accessible` is false. Among the accessible entrances, North ramp is the closest, so it is first.

```mermaid
flowchart LR
  subgraph shown["Shown to the Visitor"]
    north["northRamp: Entrance
    name: North ramp
    building: A Block
    accessible: true
    metres: 40"]
    east["eastDoors: Entrance
    name: East doors
    building: A Block
    accessible: true
    metres: 90"]
    main["mainDoors: Entrance
    name: Main doors
    building: B Block
    accessible: true
    metres: 120"]
    north --> east --> main
  end

  steps["stepEntrance: Entrance
  name: Step entrance
  building: C Block
  accessible: false
  metres: 20"]
  steps -.->|left off the list| shown
```

## What each object stores

- `northRamp`, `eastDoors`, and `mainDoors` are accessible. `metres` is the distance from the Visitor. The shown list is those three, closest first: North ramp, then East doors, then Main doors.
- `stepEntrance` is not accessible. It is 20 metres away, closer than North ramp, and it is not shown.

## Outcomes

- The Visitor looks for accessible entrances. North ramp is first because it is the closest entrance with `accessible` true.
- The list of entrances does not include the step entrance, because `accessible` is false.
