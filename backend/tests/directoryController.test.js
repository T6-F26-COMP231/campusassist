import assert from "node:assert/strict";
import test from "node:test";
import DirectoryEntry from "../models/DirectoryEntry.js";
import { getDirectory } from "../controllers/directoryController.js";

function mockResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.body = data;
      return this;
    }
  };
}

test("Story 14: returns faculty names and office locations", async (t) => {
  t.mock.method(DirectoryEntry, "find", () => ({
    select: () => ({
      sort: () => ({
        lean: async () => [
          {
            _id: "1",
            name: "Michelle Johnson",
            title: "Librarian",
            officeLocation: "L3-06"
          }
        ]
      })
    })
  }));

  const res = mockResponse();

  await getDirectory({}, res);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, {
    success: true,
    entries: [
      {
        id: "1",
        name: "Michelle Johnson",
        office: "L3-06",
        department: "Librarian"
      }
    ]
  });
});

test("Story 14: excludes entries missing names or offices", async (t) => {
  t.mock.method(DirectoryEntry, "find", () => ({
    select: () => ({
      sort: () => ({
        lean: async () => [
          { _id: "1", name: "", officeLocation: "A101" },
          { _id: "2", name: "Faculty Two", officeLocation: "" },
          { _id: "3", name: "Faculty Three", officeLocation: "B202" }
        ]
      })
    })
  }));

  const res = mockResponse();

  await getDirectory({}, res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.entries.length, 1);
  assert.equal(res.body.entries[0].name, "Faculty Three");
});

test("Story 14: sorts faculty records by name", async (t) => {
  let sortUsed;

  t.mock.method(DirectoryEntry, "find", () => ({
    select: () => ({
      sort: (criteria) => {
        sortUsed = criteria;
        return {
          lean: async () => []
        };
      }
    })
  }));

  const res = mockResponse();

  await getDirectory({}, res);

  assert.deepEqual(sortUsed, { name: 1 });
  assert.equal(res.statusCode, 200);
});

test("Story 14: returns HTTP 500 when MongoDB fails", async (t) => {
  t.mock.method(DirectoryEntry, "find", () => {
    throw new Error("Database unavailable");
  });

  const res = mockResponse();
  const originalError = console.error;
  console.error = () => {};

  try {
    await getDirectory({}, res);
  } finally {
    console.error = originalError;
  }

  assert.equal(res.statusCode, 500);
  assert.deepEqual(res.body, {
    success: false,
    message: "Unable to load faculty directory."
  });
});
