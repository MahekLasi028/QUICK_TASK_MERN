# QuickTask

QuickTask is a small personal task manager built with MongoDB, Express, React, and Node.js. Create tasks with a title and optional description, edit or delete them, mark them Pending or Completed, filter the list, and see live counts for each status.

## How it works

- **MongoDB** stores tasks, including their creation and update timestamps.
- **Express and Node.js** expose a REST API. Mongoose validates and reads/writes task documents.
- **React and Vite** render the dashboard and call the API with `fetch`.

The browser does not connect to MongoDB directly. The React app calls the Express API, which reads and writes MongoDB. The API does not return sample tasks: if the API or database is unavailable, the dashboard shows an error.

## Requirements

- Node.js 20.19.0 or newer (required by Mongoose 9).
- npm.
- MongoDB Community Server running locally, or a MongoDB Atlas cluster and its connection URI.

## Install

Open a terminal in the `quicktask-mern` directory:

```sh
npm --prefix server install
npm --prefix client install
```

Alternatively, run `npm install` from each of the `server` and `client` directories.

## Configure MongoDB and run locally

1. Start a local MongoDB server, or create an Atlas cluster and a database user. For Atlas, allow your development machine's IP in Network Access and copy the driver's connection string. Replace its username/password placeholders locally; do not commit real credentials.
2. Copy `server/.env.example` to `server/.env`. Set `MONGODB_URI` to your local URI, such as `mongodb://127.0.0.1:27017/quicktask`, or the Atlas URI. Set `PORT` if you do not want the default `5000`.
3. In a terminal, start the API:

   ```sh
   npm --prefix server run dev
   ```

   The API connects to MongoDB before it starts listening. If the URI is missing or the database cannot be reached, startup reports the error and exits; a healthy database connection is not assumed.

4. In another terminal, copy `client/.env.example` to `client/.env` if the API is not at `http://localhost:5000/api`. Set `VITE_API_URL` to the API base URL, then start the client:

   ```sh
   npm --prefix client run dev
   ```

5. Open the local URL printed by Vite (normally `http://localhost:5173`).

The server allows cross-origin requests during local development. For deployment, configure CORS to allow only the frontend origin and serve both applications over HTTPS.

## API

All task responses are JSON except for a successful deletion, which returns an empty `204` response. Task fields are `title` (required, trimmed, up to 120 characters), `description` (optional, up to 2,000 characters), `status` (`Pending` or `Completed`, defaults to `Pending`), and Mongoose's `createdAt`/`updatedAt` timestamps.

| Method | Endpoint | Purpose | Success |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Check API readiness and MongoDB connection state | `200` |
| `GET` | `/api/tasks` | List tasks, newest first | `200` |
| `GET` | `/api/tasks?status=Pending` | Filter by `Pending` or `Completed` | `200` |
| `POST` | `/api/tasks` | Create a task; JSON body requires `title` and may include `description` and `status` | `201` |
| `PUT` | `/api/tasks/:id` | Update supplied task fields | `200` |
| `DELETE` | `/api/tasks/:id` | Delete a task | `204` |

Invalid input returns `400`, missing tasks return `404`, and unexpected server errors return `500` with a safe message. A successful health response reports `database: "connected"` only after Mongoose connects; `"disconnected"` is not a database health check success.

Example create request:

```sh
curl -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Plan the week","description":"Write down three priorities"}'
```

## Tests and build

Run the server's validation and MongoDB CRUD integration tests:

```sh
npm --prefix server test
```

The integration test uses **real MongoDB** and a separate, disposable test database. Before running it, set `QUICKTASK_TEST_MONGODB_URI` in the environment to a test database URI (the example is in `server/.env.example`). The test deletes test-database task documents before and after the test; never point it at a database containing data you need. If the variable is unset, the integration test is reported as skipped, not passed.

The covered cases include required and trimmed titles, maximum lengths and status validation, partial updates, and—when a test URI is configured—health state, create/list/filter/update/delete against MongoDB, plus invalid create input.

Build the client for production:

```sh
npm --prefix client run build
```

Serve the generated `client/dist/` directory with a static host and configure `VITE_API_URL` at build time to point to the deployed API.

## Code0 development record and verification

Code0 assisted with these development activities:

1. **API implementation:** added the Mongoose task model, Express CRUD and health routes, validation, and centralized error handling. The API has a real MongoDB CRUD integration test; that test did not run in this environment because `QUICKTASK_TEST_MONGODB_URI` was not set.
2. **Input checks:** added focused validation tests for required titles, length limits, status values, and partial updates. The server test command passed these three tests.
3. **Dashboard implementation:** added the React task form, list, status controls, filters, counts, and loading/error/empty states. The production Vite build succeeded.
4. **Setup documentation:** documented local MongoDB configuration, API routes, test setup, and known limitations. The API and frontend environment variable names were checked against the application configuration.

The following checks were run separately from implementation on 2026-12-21. They provide command-level verification; no external auditor or independent human reviewer was involved:

| Check | Result |
| --- | --- |
| `npm --prefix quicktask-mern/server test` | 3 passed; 1 MongoDB CRUD integration test skipped because `QUICKTASK_TEST_MONGODB_URI` was unset |
| `npm --prefix quicktask-mern/client run build` | Passed; Vite transformed 27 modules and produced the production bundle |
| `npm --prefix quicktask-mern/server audit` | 0 vulnerabilities reported after upgrading Mongoose |
| `npm --prefix quicktask-mern/client audit` | 0 vulnerabilities reported |

The server was upgraded to Mongoose 9.13.6 to address the audit findings. This major upgrade requires Node.js 20.19.0 or newer; the server package declares that minimum. The API uses `returnDocument: "after"` to return the updated task without relying on Mongoose's deprecated `new` option. MongoDB connectivity and the CRUD integration test remain unverified here because the integration test was skipped without `QUICKTASK_TEST_MONGODB_URI`.

## Known limitations

- There is no user login or authorization; anyone who can reach the API can manage its tasks. Do not expose it publicly with personal data.
- The task list is intentionally simple: it has no pagination, search, due dates, priorities, or collaboration.
- The integration test requires a reachable MongoDB instance and an isolated disposable test database. It was skipped in the latest run because `QUICKTASK_TEST_MONGODB_URI` was unset; this does not verify connectivity.
- CORS is permissive for development and should be restricted before deployment.
- MongoDB availability, Atlas access, and deployment have not been verified by this project setup; verify them in your own environment.
- The server uses Mongoose 9.13.6 and MongoDB Node.js driver 7.9.1. Run `npm audit` regularly and address any new findings before deployment.
## ScreenShots
<img width="960" height="504" alt="Screenshot 2026-12-21 234653" src="https://github.com/user-attachments/assets/695adc12-47b3-4059-ac12-66c134b41f80" />

<img width="960" height="504" alt="Screenshot 2026-12-21 234729" src="https://github.com/user-attachments/assets/6cf7d5ec-06cc-44a6-ade6-9af31beeaaf5" />


