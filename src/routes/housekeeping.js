import { Router } from "express";
import db from "../db.js";

const router = Router();

const STATUSES = ["clean", "dirty", "in_progress", "out_of_service"];

router.get("/", (req, res) => {
  const rooms = db
    .prepare(
      `SELECT r.*, st.name AS assignee FROM rooms r
         LEFT JOIN staff st ON st.id = r.assigned_to
        ORDER BY r.number`
    )
    .all();
  const staff = db.prepare("SELECT * FROM staff WHERE active=1 ORDER BY name").all();
  res.render("housekeeping", { title: "Housekeeping", rooms, staff, statuses: STATUSES });
});

router.post("/rooms", (req, res) => {
  const { number, name, capacity } = req.body;
  if (number && number.trim()) {
    db.prepare("INSERT OR IGNORE INTO rooms (number, name, capacity) VALUES (?, ?, ?)").run(
      number.trim(),
      name?.trim() || null,
      Number(capacity) || 2
    );
  }
  res.redirect("/housekeeping");
});

router.post("/rooms/:id/status", (req, res) => {
  const { status, assigned_to } = req.body;
  if (STATUSES.includes(status)) {
    db.prepare(
      "UPDATE rooms SET hk_status=?, assigned_to=?, updated=datetime('now') WHERE id=?"
    ).run(status, assigned_to ? Number(assigned_to) : null, req.params.id);
  }
  res.redirect("/housekeeping");
});

router.post("/rooms/:id/delete", (req, res) => {
  db.prepare("DELETE FROM rooms WHERE id=?").run(req.params.id);
  res.redirect("/housekeeping");
});

export default router;
