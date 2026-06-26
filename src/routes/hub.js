import { Router } from "express";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";

const router = Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const hubFile = path.join(__dirname, "..", "..", "data", "hub.json");

// The hub reads a snapshot refreshed from your connected tools (Notion,
// Google, Asana, …). Real hotel data never goes into GitHub. We look in two
// private places, in order:
//   1. The GANDUM_HUB_JSON environment variable — used when hosted online, so
//      the data lives in the host's secure settings, not in the code.
//   2. A local file data/hub.json — used on your own computer (git-ignored).
// If neither exists, we show a friendly empty state.
function loadHub() {
  if (process.env.GANDUM_HUB_JSON) {
    try {
      return JSON.parse(process.env.GANDUM_HUB_JSON);
    } catch {
      /* fall through to file */
    }
  }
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
