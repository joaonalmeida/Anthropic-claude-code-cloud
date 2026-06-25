import { Router } from "express";
import db from "../db.js";

const router = Router();

const TYPES = ["maintenance", "housekeeping", "general"];
const PRIORITIES = ["low", "normal", "high"];

router.get("/", (req, res) => {
  const filter = req.query.status || "active"; // 'active' | 'all' | 'done'
  let where = "t.status != 'done'";
  if (filter === "all") where = "1=1";
  if (filter === "done") where = "t.status = 'done'";

  const tasks = db
    .prepare(
      `SELECT t.*, r.number AS room_number, st.name AS assignee
         FROM tasks t
         LEFT JOIN rooms r ON r.id = t.room_id
         LEFT JOIN staff st ON st.id = t.assigned_to
        WHERE ${where}
        ORDER BY CASE t.status WHEN 'open' THEN 0 WHEN 'in_progress' THEN 1 ELSE 2 END,
                 CASE t.priority WHEN 'high' THEN 0 WHEN 'normal' THEN 1 ELSE 2 END,
                 t.created DESC`
    )
    .all();

  const rooms = db.prepare("SELECT id, number FROM rooms ORDER BY number").all();
  const staff = db.prepare("SELECT id, name FROM staff WHERE active=1 ORDER BY name").all();

  res.render("tasks", {
    title: "Tasks",
    tasks,
    rooms,
    staff,
    filter,
    types: TYPES,
    priorities: PRIORITIES,
  });
});

router.post("/", (req, res) => {
  const { title, detail, type, priority, room_id, assigned_to, due } = req.body;
  if (title && title.trim()) {
    db.prepare(
      `INSERT INTO tasks (title, detail, type, priority, room_id, assigned_to, due)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(
      title.trim(),
      detail?.trim() || null,
      TYPES.includes(type) ? type : "general",
      PRIORITIES.includes(priority) ? priority : "normal",
      room_id ? Number(room_id) : null,
      assigned_to ? Number(assigned_to) : null,
      due || null
    );
  }
  res.redirect("/tasks");
});

router.post("/:id/status", (req, res) => {
  const { status } = req.body;
  const completed = status === "done" ? "datetime('now')" : "NULL";
  db.prepare(
    `UPDATE tasks SET status=?, completed=${completed} WHERE id=?`
  ).run(["open", "in_progress", "done"].includes(status) ? status : "open", req.params.id);
  res.redirect(req.get("referer") || "/tasks");
});

router.post("/:id/delete", (req, res) => {
  db.prepare("DELETE FROM tasks WHERE id=?").run(req.params.id);
  res.redirect("/tasks");
});

export default router;
