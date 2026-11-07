import express from "express";
import { fileURLToPath } from "node:url";
import path from "node:path";

import { passwordGate } from "./auth.js";
import hub from "./routes/hub.js";
import housekeeping from "./routes/housekeeping.js";
import tasks from "./routes/tasks.js";
import staff from "./routes/staff.js";
import rececao from "./routes/rececao/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(passwordGate); // ask for the shared password (when one is configured)
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "..", "public")));

// Make the current path available to every view (for nav highlighting).
app.use((req, res, next) => {
  res.locals.currentPath = req.path;
  next();
});

app.use("/", hub);
app.use("/housekeeping", housekeeping);
app.use("/tasks", tasks);
app.use("/staff", staff);
app.use("/rececao", rececao);

app.use((req, res) => {
  res.status(404).render("error", { title: "Not found", message: "Page not found." });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n  🌱 Gandum OS running at http://localhost:${PORT}\n`);
});
