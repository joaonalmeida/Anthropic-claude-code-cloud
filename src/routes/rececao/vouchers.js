import { Router } from "express";
import db from "../../db.js";
import { today, clean, pick, nowLisbon } from "./shared.js";

// Vouchers, permutas e cortesias — Notion 6.6. Regista, valida e marca como usado.
const router = Router();
const KINDS = ["unica", "multipla", "permuta", "cortesia"];

function effectiveStatus(v) {
  if (v.status === "emitido" && v.valid_until && v.valid_until < today()) return "caducado";
  return v.status;
}

router.get("/", (req, res) => {
  const q = clean(req.query.q);
  const filter = pick(req.query.f, ["ativos", "usados", "todos"], "ativos");
  let where = filter === "ativos" ? "status='emitido'" : filter === "usados" ? "status='usado'" : "1=1";
  const params = [];
  if (q) {
    where += " AND (code LIKE ? OR counterpart LIKE ? OR service LIKE ? OR used_ref LIKE ?)";
    params.push(...Array(4).fill(`%${q}%`));
  }
  const list = db.prepare(`SELECT * FROM vouchers WHERE ${where} ORDER BY created DESC LIMIT 300`).all(...params)
    .map((v) => ({ ...v, eff: effectiveStatus(v) }));

  // Validação rápida por código exato.
  let check = null;
  if (q) {
    const v = db.prepare("SELECT * FROM vouchers WHERE code = ? COLLATE NOCASE").get(q);
    check = v ? { ...v, eff: effectiveStatus(v) } : { notFound: true, code: q };
  }
  res.render("rececao/vouchers", { title: "Vouchers", list, q, filter, check, kinds: KINDS, msg: req.query.msg || null });
});

router.post("/", (req, res) => {
  const b = req.body;
  const code = clean(b.code)?.toUpperCase();
  if (!code) return res.redirect("/rececao/vouchers");
  try {
    db.prepare(
      `INSERT INTO vouchers (code, kind, counterpart, service, value, issued, valid_until, doc_ref, authorized_by, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      code,
      pick(b.kind, KINDS, "unica"),
      clean(b.counterpart),
      clean(b.service),
      b.value ? Number(b.value) : null,
      b.issued || today(),
      b.valid_until || null,
      clean(b.doc_ref),
      clean(b.authorized_by),
      clean(b.notes)
    );
  } catch (e) {
    if (String(e.message).includes("UNIQUE")) {
      return res.redirect("/rececao/vouchers?msg=" + encodeURIComponent(`Já existe um voucher com o código ${code}.`));
    }
    throw e;
  }
  res.redirect("/rececao/vouchers?q=" + encodeURIComponent(code));
});

// "Voucher presente": o hóspede apresenta o voucher e marca-se como usado.
router.post("/:id/usar", (req, res) => {
  const v = db.prepare("SELECT * FROM vouchers WHERE id=?").get(req.params.id);
  if (!v) return res.redirect("/rececao/vouchers");
  if (v.status !== "emitido") {
    return res.redirect("/rececao/vouchers?msg=" + encodeURIComponent(`O voucher ${v.code} não está disponível (estado: ${v.status}).`));
  }
  if (v.valid_until && v.valid_until < today() && !req.body.override) {
    return res.redirect("/rececao/vouchers?q=" + encodeURIComponent(v.code) + "&msg=" + encodeURIComponent("Voucher fora da validade. Só com exceção aprovada pela direção."));
  }
  const note = req.body.override ? `Usado fora da validade — exceção aprovada por ${clean(req.body.override_by) || "?"}.` : null;
  db.prepare(
    "UPDATE vouchers SET status='usado', used_at=?, used_ref=?, used_by=?, notes=TRIM(COALESCE(notes,'') || ' ' || COALESCE(?, '')) WHERE id=?"
  ).run(nowLisbon(), clean(req.body.used_ref), clean(req.body.used_by), note, v.id);
  res.redirect("/rececao/vouchers?q=" + encodeURIComponent(v.code) + "&msg=" + encodeURIComponent(`Voucher ${v.code} marcado como usado. Não esquecer: n.º do voucher nas notas da reserva no HOST.`));
});

router.post("/:id/estado", (req, res) => {
  const status = pick(req.body.status, ["emitido", "usado", "caducado"], null);
  if (status === "emitido") {
    db.prepare("UPDATE vouchers SET status='emitido', used_at=NULL, used_ref=NULL, used_by=NULL WHERE id=?").run(req.params.id);
  } else if (status) {
    db.prepare("UPDATE vouchers SET status=? WHERE id=?").run(status, req.params.id);
  }
  res.redirect(req.get("referer") || "/rececao/vouchers");
});

router.post("/:id/delete", (req, res) => {
  db.prepare("DELETE FROM vouchers WHERE id=?").run(req.params.id);
  res.redirect("/rececao/vouchers");
});

export default router;
