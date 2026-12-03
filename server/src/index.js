import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

// Always load server/.env relative to this file, regardless of terminal cwd.
const envPath = fileURLToPath(new URL("../.env", import.meta.url));
const envResult = dotenv.config({ path: envPath });
if (envResult.error && envResult.error.code !== "ENOENT") {
  console.error("Could not read server/.env:", envResult.error.message);
}

import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";
import auth from "./routes/auth.js";
import profile from "./routes/profile.js";
import jobs from "./routes/jobs.js";
import apps from "./routes/applications.js";
import ai from "./routes/ai.js";
import dashboard from "./routes/dashboard.js";
import resumes from "./routes/resumes.js";
import companies from "./routes/companies.js";
import discovery from "./routes/discovery.js";
import workflow from "./routes/workflow.js";
import gmail from "./routes/gmail.js";
import notifications from "./routes/notifications.js";
import { startLocalScheduler } from "./services/scheduler.js";

const app = express();
app.disable("x-powered-by");
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));
app.use(morgan("tiny"));
app.use("/api", rateLimit({ windowMs: 900000, limit: 300 }));

app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", auth);
app.use("/api/profile", profile);
app.use("/api/jobs", jobs);
app.use("/api/applications", apps);
app.use("/api/ai", ai);
app.use("/api/dashboard", dashboard);
app.use("/api/resumes", resumes);
app.use("/api/companies", companies);
app.use("/api/discovery", discovery);
app.use("/api/workflow", workflow);
app.use("/api/gmail", gmail);
app.use("/api/notifications", notifications);

app.use((req, res) => res.status(404).json({ message: "Route not found" }));
app.use((err, req, res, next) => {
  if (process.env.NODE_ENV !== "test") console.error(err.message);
  res.status(err.status || 500).json({ message: err.status ? err.message : "Something went wrong" });
});

if (process.env.NODE_ENV !== "test") {
  const mongoUri = process.env.MONGODB_URI?.trim();
  if (!mongoUri) {
    console.error(`MONGODB_URI is missing. Add it to ${envPath}`);
    process.exit(1);
  }

  let mongoHost;
  try {
    mongoHost = new URL(mongoUri).host;
  } catch {
    console.error("MONGODB_URI is not a valid MongoDB connection URL. Check server/.env.");
    process.exit(1);
  }

  console.log(`Connecting to MongoDB host: ${mongoHost}`);
  mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10000 })
    .then(() => { startLocalScheduler(); app.listen(process.env.PORT || 5000, () => console.log("Job Hunter API ready")); })
    .catch((error) => {
      console.error("MongoDB connection failed:", error.message);
      console.error("Check the Atlas URI, database username/password, and Atlas Network Access IP allowlist.");
      process.exit(1);
    });
}

export default app;
