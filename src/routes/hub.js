import { Router } from "express";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";

const router = Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const hubFile = path.join(__dirname, "..", "..", "data", "hub.json");

// The hub reads a snapshot file (data/hub.json) that is refreshed from your
// connected tools (Notion, Google, …). The file is git-ignored so real hotel
// data never leaves your machine. If it's missing, we show friendly empties.
function loadHub() {
  try {
    return JSON.parse(fs.readFileSync(hubFile, "utf8"));
  } catch {
    return null;
  }
}

router.get("/", (req, res) => {
  const hub = loadHub();
  res.render("hub", { title: "Today", hub });
});

export default router;
