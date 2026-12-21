const test = require("node:test");
const assert = require("node:assert/strict");
const { validateTaskInput } = require("../src/utils/taskValidation");

test("task input validation requires a non-empty title", () => {
  assert.deepEqual(validateTaskInput({ title: "  " }), ["Title is required."]);
  assert.deepEqual(validateTaskInput({ title: "Plan the week" }), []);
});

test("task input validation limits strings and checks status", () => {
  assert.equal(validateTaskInput({ title: "x".repeat(121) }).length, 1);
  assert.deepEqual(validateTaskInput({ title: "Valid", status: "Done" }), [
    "Status must be Pending or Completed.",
  ]);
  assert.deepEqual(validateTaskInput({ title: "Valid", description: 12 }), [
    "Description must be a string.",
  ]);
});

test("partial task updates validate only supplied fields", () => {
  assert.deepEqual(validateTaskInput({ status: "Completed" }, { partial: true }), []);
  assert.deepEqual(validateTaskInput({}, { partial: true }), []);
});

const testMongoUri = process.env.QUICKTASK_TEST_MONGODB_URI;
test(
  "task API performs CRUD against the configured MongoDB test database",
  { skip: testMongoUri ? false : "Set QUICKTASK_TEST_MONGODB_URI to run MongoDB integration tests." },
  async () => {
    const mongoose = require("mongoose");
    const app = require("../src/app");
    const Task = require("../src/models/Task");
    const server = app.listen(0);

    try {
      await mongoose.connect(testMongoUri);
      app.locals.databaseReady = true;
      await Task.deleteMany({});
      const baseUrl = `http://127.0.0.1:${server.address().port}`;

      const healthResponse = await fetch(`${baseUrl}/api/health`);
      assert.equal(healthResponse.status, 200);
      assert.equal((await healthResponse.json()).database, "connected");

      const invalidResponse = await fetch(`${baseUrl}/api/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: " " }),
      });
      assert.equal(invalidResponse.status, 400);

      const createResponse = await fetch(`${baseUrl}/api/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Integration task", description: "Created by test" }),
      });
      assert.equal(createResponse.status, 201);
      const created = await createResponse.json();
      assert.equal(created.status, "Pending");

      const listResponse = await fetch(`${baseUrl}/api/tasks?status=Pending`);
      assert.equal(listResponse.status, 200);
      assert.equal((await listResponse.json()).length, 1);

      const updateResponse = await fetch(`${baseUrl}/api/tasks/${created._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Completed" }),
      });
      assert.equal(updateResponse.status, 200);
      assert.equal((await updateResponse.json()).status, "Completed");

      const deleteResponse = await fetch(`${baseUrl}/api/tasks/${created._id}`, {
        method: "DELETE",
      });
      assert.equal(deleteResponse.status, 204);
      assert.equal(await Task.countDocuments(), 0);
    } finally {
      await Task.deleteMany({});
      await mongoose.disconnect();
      await new Promise((resolve, reject) =>
        server.close((error) => (error ? reject(error) : resolve())),
      );
    }
  },
);
