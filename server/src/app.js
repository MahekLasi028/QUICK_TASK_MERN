const express = require("express");
const cors = require("cors");
const tasksRouter = require("./routes/tasks");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(cors());
app.use(express.json({ limit: "20kb" }));

app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    database: req.app.locals.databaseReady ? "connected" : "disconnected",
  });
});

app.use("/api/tasks", tasksRouter);
app.use((req, res) => res.status(404).json({ message: "Route not found." }));
app.use(errorHandler);

module.exports = app;
