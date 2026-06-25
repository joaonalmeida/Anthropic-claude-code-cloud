import { Router } from "express";
import db from "../db.js";

const router = Router();

router.get("/", (req, res) => {
  const today = new Date().toISOString().slice(0, 10);

  const roomsToClean = db
    .prepare("SELECT COUNT(*) c FROM rooms WHERE hk_status IN ('dirty','in_progress')")
    .get().c;
  const roomsClean = db.prepare("SELECT COUNT(*) c FROM rooms WHERE hk_status='clean'").get().c;

  const openTasks = db
    .prepare("SELECT COUNT(*) c FROM tasks WHERE status!='done'")
    .get().c;
  const highPriority = db
    .prepare("SELECT COUNT(*) c FROM tasks WHERE status!='done' AND priority='high'")
    .get().c;

  const onShift = db
    .prepare(
      `SELECT s.*, st.name, st.role AS staff_role
         FROM shifts s JOIN staff st ON st.id = s.staff_id
        WHERE s.date = ? ORDER BY s.start_time`
    )
    .all(today);

  const urgentTasks = db
    .prepare(
      `SELECT t.*, r.number AS room_number, st.name AS assignee
         FROM tasks t
         LEFT JOIN rooms r ON r.id = t.room_id
         LEFT JOIN staff st ON st.id = t.assigned_to
        WHERE t.status != 'done'
        ORDER BY CASE t.priority WHEN 'high' THEN 0 WHEN 'normal' THEN 1 ELSE 2 END,
                 t.created
        LIMIT 6`
    )
    .all();

  const dirtyRooms = db
    .prepare(
      `SELECT r.*, st.name AS assignee FROM rooms r
         LEFT JOIN staff st ON st.id = r.assigned_to
        WHERE r.hk_status IN ('dirty','in_progress')
        ORDER BY r.number`
    )
    .all();

  res.render("dashboard", {
    title: "Dashboard",
    today,
    stats: { roomsToClean, roomsClean, openTasks, highPriority },
    onShift,
    urgentTasks,
    dirtyRooms,
  });
});

export default router;
