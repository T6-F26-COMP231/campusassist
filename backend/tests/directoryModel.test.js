import test from "node:test";
import assert from "node:assert/strict";
import DirectoryEntry, {
  EMPTY_OFFICE_MESSAGE,
  NAME_REQUIRED_MESSAGE
} from "../models/DirectoryEntry.js";
import { FACULTY_DIRECTORY } from "../data/facultyDirectory.js";

test("Story 14: a directory entry keeps the faculty member and their office", () => {
  const entry = new DirectoryEntry({
    name: "  Michelle Johnson  ",
    title: "  Librarian  ",
    officeLocation: "  L3-06  "
  });

  assert.equal(entry.validateSync(), undefined);
  assert.equal(entry.name, "Michelle Johnson");
  assert.equal(entry.title, "Librarian");
  assert.equal(entry.officeLocation, "L3-06");
});

test("Story 14: an entry can omit the optional title", () => {
  const entry = new DirectoryEntry({
    name: "Richard Sims",
    officeLocation: "L3-06"
  });

  assert.equal(entry.validateSync(), undefined);
  assert.equal(entry.title, "");
});

test("Story 14: a faculty name is required", () => {
  const entry = new DirectoryEntry({
    name: "   ",
    officeLocation: "L3-06"
  });

  const error = entry.validateSync();

  assert.equal(error.errors.name.message, NAME_REQUIRED_MESSAGE);
});

test("Story 30: an empty office location is not saved", () => {
  for (const officeLocation of ["", "   "]) {
    const entry = new DirectoryEntry({
      name: "Michelle Johnson",
      officeLocation
    });

    const error = entry.validateSync();

    assert.equal(error.errors.officeLocation.message, EMPTY_OFFICE_MESSAGE, officeLocation);
  }
});

test("Story 14: the sample faculty list has a name and an office for every person", () => {
  assert.ok(FACULTY_DIRECTORY.length >= 2);

  for (const person of FACULTY_DIRECTORY) {
    const entry = new DirectoryEntry(person);

    assert.equal(entry.validateSync(), undefined, person.name);
    assert.equal(entry.name, person.name);
    assert.ok(entry.officeLocation.trim(), person.name);
  }
});
