import { Router } from "express";
import db from "../../db.js";
import { today, addDays, nights, ptDate, clean, pick, nowLisbon } from "./shared.js";

const router = Router();

const eur = (n, lang) =>
  new Intl.NumberFormat(lang === "en" ? "en-GB" : "pt-PT", { style: "currency", currency: "EUR" }).format(n || 0);

export function computeQuote(q) {
  const n = nights(q.arrival, q.departure);
  const roomsTotal = q.rooms_qty * q.rooms_price * n;
  const housesTotal = q.houses_qty * q.houses_price * n;
  const subtotal = roomsTotal + housesTotal + (q.extras_value || 0);
  const discount = subtotal * ((q.discount_pct || 0) / 100);
  return { n, roomsTotal, housesTotal, subtotal, discount, total: subtotal - discount };
}

export function quoteEmail(q, signer) {
  const c = computeQuote(q);
  const en = q.lang === "en";
  const L = [];
  const units = [];
  if (q.rooms_qty) units.push(en
    ? `${q.rooms_qty} × Earth Room (Quarto da Terra) · ${eur(q.rooms_price, "en")}/night → ${eur(c.roomsTotal, "en")}`
    : `${q.rooms_qty} × Quarto da Terra · ${eur(q.rooms_price)}/noite → ${eur(c.roomsTotal)}`);
  if (q.houses_qty) units.push(en
    ? `${q.houses_qty} × Casa do Monte · ${eur(q.houses_price, "en")}/night → ${eur(c.housesTotal, "en")}`
    : `${q.houses_qty} × Casa do Monte · ${eur(q.houses_price)}/noite → ${eur(c.housesTotal)}`);
  const pax = en
    ? `${q.adults} adult${q.adults === 1 ? "" : "s"}${q.children ? `, ${q.children} child${q.children === 1 ? "" : "ren"}` : ""}`
    : `${q.adults} adulto${q.adults === 1 ? "" : "s"}${q.children ? `, ${q.children} criança${q.children === 1 ? "" : "s"}` : ""}`;

  if (en) {
    L.push(`Dear ${q.client_name},`, "", "Thank you for your interest in Gandum. We are pleased to send you our proposal:", "");
    L.push(`Arrival: ${ptDate(q.arrival)}`, `Departure: ${ptDate(q.departure)}`, `Nights: ${c.n}`, `Guests: ${pax}`, "");
    L.push("Details:", ...units.map((u) => `• ${u}`));
    if (q.extras_value || q.extras_desc) L.push(`• ${q.extras_desc || "Extras"}${q.extras_value ? ` → ${eur(q.extras_value, "en")}` : ""}`);
    if (c.discount) L.push(`• Discount ${q.discount_pct}% → −${eur(c.discount, "en")}`);
    L.push("", `Total: ${eur(c.total, "en")} (VAT included)`, "");
    if (q.notes) L.push(q.notes, "");
    L.push("Check-in is from 3 pm and check-out is until 12 noon.");
    if (q.valid_until) L.push(`This proposal is valid until ${ptDate(q.valid_until)} and is subject to availability at the time of booking.`);
    L.push("", "We will be happy to answer any questions.", "", "Kind regards,");
  } else {
    L.push(`Estimado/a ${q.client_name},`, "", "Agradecemos o seu interesse no Gandum. Temos o gosto de enviar a nossa proposta:", "");
    L.push(`Data de chegada: ${ptDate(q.arrival)}`, `Data de saída: ${ptDate(q.departure)}`, `N.º de noites: ${c.n}`, `Pessoas: ${pax}`, "");
    L.push("Detalhe:", ...units.map((u) => `• ${u}`));
    if (q.extras_value || q.extras_desc) L.push(`• ${q.extras_desc || "Extras"}${q.extras_value ? ` → ${eur(q.extras_value)}` : ""}`);
    if (c.discount) L.push(`• Desconto ${q.discount_pct}% → −${eur(c.discount)}`);
    L.push("", `Total: ${eur(c.total)} (IVA incluído)`, "");
    if (q.notes) L.push(q.notes, "");
    L.push("O check-in é a partir das 15h00 e o check-out até às 12h00.");
    if (q.valid_until) L.push(`Esta proposta é válida até ${ptDate(q.valid_until)} e está sujeita a disponibilidade no momento da reserva.`);
    L.push("", "Ficamos ao dispor para qualquer questão.", "", "Com os melhores cumprimentos,");
  }
  if (signer) L.push(signer);
  L.push("Gandum Village · Montemor-o-Novo");
  const subject = en ? `Gandum · Proposal ${ptDate(q.arrival)}–${ptDate(q.departure)}` : `Gandum · Proposta ${ptDate(q.arrival)}–${ptDate(q.departure)}`;
  return { subject, body: L.join("\n") };
}

router.get("/", (req, res) => {
  const list = db.prepare("SELECT * FROM quotes ORDER BY created DESC LIMIT 200").all()
    .map((q) => ({ ...q, calc: computeQuote(q) }));
  res.render("rececao/cotacoes", {
    title: "Cotações", list, eur,
    defaults: { arrival: addDays(today(), 7), departure: addDays(today(), 9), valid_until: addDays(today(), 7) },
  });
});

router.get("/:id", (req, res, next) => {
  const q = db.prepare("SELECT * FROM quotes WHERE id=?").get(req.params.id);
  if (!q) return next();
  const email = quoteEmail(q, q.author);
  const mailto = `mailto:${encodeURIComponent(q.client_email || "")}?subject=${encodeURIComponent(email.subject)}&body=${encodeURIComponent(email.body)}`;
  res.render("rececao/cotacao", { title: "Cotação", q, calc: computeQuote(q), email, mailto, eur });
});

function readQuote(b) {
  return [
    clean(b.client_name) || "Cliente",
    clean(b.client_email),
    pick(b.lang, ["pt", "en"], "pt"),
    b.arrival,
    b.departure,
    Number(b.adults) || 1,
    Number(b.children) || 0,
    Number(b.rooms_qty) || 0,
    Number(b.rooms_price) || 0,
    Number(b.houses_qty) || 0,
    Number(b.houses_price) || 0,
    clean(b.extras_desc),
    Number(b.extras_value) || 0,
    Math.min(100, Math.max(0, Number(b.discount_pct) || 0)),
    b.valid_until || null,
    clean(b.notes),
    clean(b.author),
  ];
}

router.post("/", (req, res) => {
  const b = req.body;
  if (!b.arrival || !b.departure || b.departure <= b.arrival) return res.redirect("/rececao/cotacoes");
  const info = db.prepare(
    `INSERT INTO quotes (client_name, client_email, lang, arrival, departure, adults, children, rooms_qty, rooms_price,
       houses_qty, houses_price, extras_desc, extras_value, discount_pct, valid_until, notes, author)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(...readQuote(b));
  res.redirect(`/rececao/cotacoes/${info.lastInsertRowid}`);
});

router.post("/:id/editar", (req, res) => {
  const b = req.body;
  if (b.arrival && b.departure && b.departure > b.arrival) {
    db.prepare(
      `UPDATE quotes SET client_name=?, client_email=?, lang=?, arrival=?, departure=?, adults=?, children=?, rooms_qty=?,
         rooms_price=?, houses_qty=?, houses_price=?, extras_desc=?, extras_value=?, discount_pct=?, valid_until=?, notes=?, author=?
       WHERE id=?`
    ).run(...readQuote(b), req.params.id);
  }
  res.redirect(`/rececao/cotacoes/${req.params.id}`);
});

router.post("/:id/estado", (req, res) => {
  const status = pick(req.body.status, ["rascunho", "enviada", "aceite", "recusada"], "rascunho");
  db.prepare("UPDATE quotes SET status=?, sent_at=CASE WHEN ?='enviada' THEN ? ELSE sent_at END WHERE id=?")
    .run(status, status, nowLisbon(), req.params.id);
  res.redirect(`/rececao/cotacoes/${req.params.id}`);
});

router.post("/:id/delete", (req, res) => {
  db.prepare("DELETE FROM quotes WHERE id=?").run(req.params.id);
  res.redirect("/rececao/cotacoes");
});

export default router;
