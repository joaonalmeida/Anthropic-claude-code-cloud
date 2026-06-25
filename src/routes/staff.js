import { Router } from "express";
import db from "../db.js";

const router = Router();

const ROLES = ["manager", "staff"];

router.get("/", (req, res) => {
  const team = db
    .prepare("SELECT * FROM staff ORDER BY active DESC, name")
    .all();
  res.render("staff", { title: "Staff", team, roles: ROLES });
});

router.post("/", (req, res) => {
  const { name, role, phone } = req.body;
  if (name && name.trim()) {
    db.prepare("INSERT INTO staff (name, role, phone) VALUES (?, ?, ?)").run(
      name.trim(),
      ROLES.includes(role) ? role : "staff",
      phone?.trim() || null
    );
  }
  res.redirect("/staff");
});

router.post("/:id/toggle", (req, res) => {
  db.prepare("UPDATE staff SET active = 1 - active WHERE id=?").run(req.params.id);
  res.redirect("/staff");
});

export default router;
