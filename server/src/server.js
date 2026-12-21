require("dotenv").config();
const mongoose = require("mongoose");
const app = require("./app");

const port = Number(process.env.PORT) || 5000;
const mongoUri = process.env.MONGODB_URI;

async function startServer() {
  if (!mongoUri) {
    throw new Error("MONGODB_URI is required. Copy .env.example to .env and configure MongoDB.");
  }

  await mongoose.connect(mongoUri);
  app.locals.databaseReady = true;
  app.listen(port, () => {
    console.log(`QuickTask API listening on http://localhost:${port}`);
  });
}

startServer().catch((error) => {
  console.error("Could not start QuickTask API:", error.message);
  process.exitCode = 1;
});
