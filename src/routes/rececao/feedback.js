import { Router } from "express";
import db from "../../db.js";
import { today, allRooms, clean, pick, FEEDBACK_CHANNELS, FEEDBACK_CATEGORIES } from "./shared.js";

const router = Router();

router.get("/", (req, res) => {
  const filter = pick(req.query.f, ["aberto", "todos", "negativo", "positivo"], "todos");
  const where = {
    aberto: "f.status='aberto'",
    todos: "1=1",
    negativo: "f.sentiment='negativo'",
    positivo: "f.sentiment='positivo'",
  }[filter];
  const items = db.prepare(
    `SELECT f.*, r.number AS room_number FROM feedback f LEFT JOIN rooms r ON r.id = f.room_id
      WHERE ${where} ORDER BY f.date DESC, f.id DESC LIMIT 200`
  ).all();
  const stats = db.prepare(
    `SELECT sentiment, COUNT(*) AS n FROM feedback WHERE date >= date('now','-30 days') GROUP BY sentiment`
  ).all().reduce((a, r) => ((a[r.sentiment] = r.n), a), {});
  const byCat = db.prepare(
    `SELECT category, COUNT(*) AS n FROM feedback WHERE sentiment='negativo' AND date >= date('now','-90 days')
      GROUP BY category ORDER BY n DESC LIMIT 5`
  ).all();
  res.render("rececao/feedback", {
    title: "Feedback de clientes",
    items, filter, stats, byCat,
    rooms: allRooms(), channels: FEEDBACK_CHANNELS, categories: FEEDBACK_CATEGORIES,
  });
});

router.post("/", (req, res) => {
  const b = req.body;
  if (clean(b.text)) {
    const sentiment = pick(b.sentiment, ["positivo", "neutro", "negativo"], "neutro");
    const action = clean(b.action);
    db.prepare(
      `INSERT INTO feedback (date, room_id, host_ref, channel, sentiment, category, text, action, status, author)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      b.date || today(),
      b.room_id ? Number(b.room_id) : null,
      clean(b.host_ref),
      pick(b.channel, FEEDBACK_CHANNELS, "Outro"),
      sentiment,
      pick(b.category, FEEDBACK_CATEGORIES, "Outro"),
      clean(b.text),
      action,
      sentiment === "negativo" && !b.resolved ? "aberto" : "resolvido",
      clean(b.author)
    );
  }
  res.redirect("/rececao/feedback");
});

router.post("/:id", (req, res) => {
  db.prepare("UPDATE feedback SET action=COALESCE(?, action), status=? WHERE id=?").run(
    clean(req.body.action),
    pick(req.body.status, ["aberto", "resolvido"], "resolvido"),
    req.params.id
  );
  res.redirect(req.get("referer") || "/rececao/feedback");
});

router.post("/:id/delete", (req, res) => {
  db.prepare("DELETE FROM feedback WHERE id=?").run(req.params.id);
  res.redirect("/rececao/feedback");
});

export default router;
