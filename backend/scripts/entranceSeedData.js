// Story 33 - Issue #338
// Sample records from docs/design/object-accessible-entrances.md.
// Distances represent the sample Visitor position in that diagram.
export const campusEntrances = [
  {
    entranceId: "northRamp",
    name: "North ramp",
    building: "A Block",
    accessible: true,
    metres: 40
  },
  {
    entranceId: "eastDoors",
    name: "East doors",
    building: "A Block",
    accessible: true,
    metres: 90
  },
  {
    entranceId: "mainDoors",
    name: "Main doors",
    building: "B Block",
    accessible: true,
    metres: 120
  },
  {
    entranceId: "stepEntrance",
    name: "Step entrance",
    building: "C Block",
    accessible: false,
    metres: 20
  }
];

// Accept a model so tests can use a separate test collection.
export async function seedEntranceRecords(
  EntranceModel,
  records = campusEntrances
) {
  // Validate every record before writing any of them.
  for (const entrance of records) {
    await new EntranceModel(entrance).validate();
  }

  // Running again updates the same IDs instead of adding duplicates.
  for (const entrance of records) {
    await EntranceModel.updateOne(
      { entranceId: entrance.entranceId },
      { $set: entrance },
      {
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );
  }

  return records.length;
}