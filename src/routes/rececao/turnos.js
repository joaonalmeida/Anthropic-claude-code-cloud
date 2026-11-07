import { Router } from "express";
import db from "../../db.js";
import { today, clean, pick, nowLisbon } from "./shared.js";

// Passagem de turno — SOP-124-2026 (6.0.1.26). Seis secções; secção vazia = "Nada".
const router = Router();

export const SECTIONS = [
  ["feito", "1. Feito"],
  ["por_fazer", "2. Por fazer e porquê"],
  ["hospedes", "3. Hóspedes (por quarto/casa, sem nomes)"],
  ["caixa", "4. Caixa e pagamentos"],
  ["manutencao", "5. Manutenção e housekeeping"],
  ["recados", "6. Recados"],
];

router.get("/", (req, res) => {
  const handovers = db.prepare("SELECT * FROM handovers ORDER BY date DESC, created DESC LIMIT 30").all();
  const items = db.prepare("SELECT * FROM followups ORDER BY status, created DESC").all();
  const byHandover = {};
  for (const f of items) (byHandover[f.handover_id] ||= []).push(f);
  const open = items.filter((f) => f.status === "aberto");
  res.render("rececao/turnos", { title: "Passagem de turno", handovers, byHandover, open, sections: SECTIONS });
});

router.get("/:id", (req, res, next) => {
  const h = db.prepare("SELECT * FROM handovers WHERE id=?").get(req.params.id);
  if (!h) return next();
  const items = db.prepare("SELECT * FROM followups WHERE handover_id=? ORDER BY id").all(h.id);
  res.render("rececao/turno", { title: "Passagem de turno", h, items, sections: SECTIONS });
});

router.post("/", (req, res) => {
  const b = req.body;
  const author = clean(b.author);
  if (!author) return res.redirect("/rececao/turnos");
  const vals = SECTIONS.map(([k]) => clean(b[k]) || "Nada");
  const id = db.transaction(() => {
    const info = db.prepare(
      `INSERT INTO handovers (date, shift, author, feito, por_fazer, hospedes, caixa, manutencao, recados, created)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(b.date || today(), pick(b.shift, ["primeiro", "intermedio", "segundo"], "primeiro"), author, ...vals, nowLisbon());
    // Cada linha de "Requer seguimento" vira um pendente que fica aberto até "Concluído".
    const lines = (b.followups || "").split("\n").map((l) => l.trim()).filter(Boolean);
    const ins = db.prepare("INSERT INTO followups (handover_id, text, owner) VALUES (?, ?, ?)");
    for (const line of lines) {
      const [text, owner] = line.split(/\s+@\s*/);
      ins.run(info.lastInsertRowid, text, clean(owner) || clean(b.followup_owner));
    }
    return info.lastInsertRowid;
  })();
  res.redirect(`/rececao/turnos/${id}`);
});

router.post("/followups", (req, res) => {
  const text = clean(req.body.text);
  if (text) db.prepare("INSERT INTO followups (text, owner) VALUES (?, ?)").run(text, clean(req.body.owner));
  res.redirect(req.get("referer") || "/rececao/turnos");
});

router.post("/followups/:id/close", (req, res) => {
  db.prepare(
    "UPDATE followups SET status='concluido', closed_note=?, closed_by=?, closed_at=? WHERE id=?"
  ).run(pick(req.body.note, ["FEITO", "PAGO", "Entregue"], "FEITO"), clean(req.body.by), nowLisbon(), req.params.id);
  res.redirect(req.get("referer") || "/rececao/turnos");
});

router.post("/followups/:id/reopen", (req, res) => {
  db.prepare("UPDATE followups SET status='aberto', closed_note=NULL, closed_by=NULL, closed_at=NULL WHERE id=?").run(req.params.id);
  res.redirect(req.get("referer") || "/rececao/turnos");
});

router.post("/:id/delete", (req, res) => {
  db.prepare("DELETE FROM handovers WHERE id=?").run(req.params.id);
  res.redirect("/rececao/turnos");
});

export default router;
