
# ERD: find the room for an event

Story 32. A Visitor searches for an event so that the room is shown and directions to that room can start. Each event is one `Event`. Its `room` is the room where the event is held, and that room is one `Place` on the walkable map.

`name` and `room` are the details a Visitor sees. A search matches `name`, ignoring capital letters, and accepts part of a name. `room` is text such as `A3-74`. Choosing the room looks for the one `Place` whose name or room code matches that text. An event with no `room`, or a `room` that matches no `Place` or more than one, does not start directions.

```mermaid
erDiagram
  Place |o--o{ Event : holds
  Event {
    String id PK
    String name
    String room
  }
  Place {
    String id PK
    String name
    String floor
    String building
  }
```

## What the entities store

- `Event` is one event a Visitor can attend. `name` is what the Visitor searches for. `room` is the room shown for that event. One event is New Student Orientation in room `A3-74`. Another is Campus Open House in room `Bookstore (B2-02)`.
- `Place` is one place the directions already know. `id` is the place the walkable map starts directions to. `name`, `floor`, and `building` say which place it is and where.

One place can hold many events. One event is held in one place, or in none when its `room` cannot be matched to a place. `room` is text, not a key, so the link to a `Place` is found when the Visitor chooses the room.

## Outcomes

- Search for New Student Orientation. The event is found, and the room shown is `A3-74`.
- Choose that room. It matches one `Place`, so directions start to that place.
- Search for a name that has no event. No `Event` matches, so no room is shown.
- Choose a room that is empty or that matches no `Place`. Directions do not start, and the Visitor sees a message.
