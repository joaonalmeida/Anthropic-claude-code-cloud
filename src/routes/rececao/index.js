import { Router } from "express";
import db from "../../db.js";
import { today, addDays, allRooms, clean, pick, nowLisbon, locals, HK_REQUESTS } from "./shared.js";
import turnos from "./turnos.js";
import feedback from "./feedback.js";
import vouchers from "./vouchers.js";
import cotacoes from "./cotacoes.js";

const router = Router();
router.use(locals);

const stayCols = `s.*, r.number AS room_number, r.name AS room_name, r.hk_status`;

// --- Painel do dia --------------------------------------------------------
router.get("/", (req, res) => {
  const d = /^\d{4}-\d{2}-\d{2}$/.test(req.query.d || "") ? req.query.d : today();

  const arrivals = db.prepare(
    `SELECT ${stayCols} FROM stays s LEFT JOIN rooms r ON r.id = s.room_id
      WHERE s.arrival = ? AND s.status != 'cancelado' ORDER BY s.eta IS NULL, s.eta, r.number`
  ).all(d);
  const departures = db.prepare(
    `SELECT ${stayCols} FROM stays s LEFT JOIN rooms r ON r.id = s.room_id
      WHERE s.departure = ? AND s.status != 'cancelado' ORDER BY r.number`
  ).all(d);
  const inHouse = db.prepare(
    `SELECT ${stayCols} FROM stays s LEFT JOIN rooms r ON r.id = s.room_id
      WHERE s.status = 'em_casa' ORDER BY r.number`
  ).all();

  const hkRequests = db.prepare(
    `SELECT t.*, r.number AS room_number FROM tasks t LEFT JOIN rooms r ON r.id = t.room_id
      WHERE t.type = 'housekeeping' AND t.status != 'done'
      ORDER BY CASE t.priority WHEN 'high' THEN 0 WHEN 'normal' THEN 1 ELSE 2 END, t.created`
  ).all();

  const followups = db.prepare(
    `SELECT f.*, h.date AS h_date, h.shift AS h_shift, h.author AS h_author
       FROM followups f LEFT JOIN handovers h ON h.id = f.handover_id
      WHERE f.status = 'aberto' ORDER BY f.created`
  ).all();

  const lastHandover = db.prepare("SELECT * FROM handovers ORDER BY created DESC, id DESC LIMIT 1").get();

  const vouchersToday = db.prepare(
    `SELECT s.voucher_code, r.number AS room_number, v.status AS v_status, v.valid_until, v.id AS v_id
       FROM stays s LEFT JOIN rooms r ON r.id = s.room_id
       LEFT JOIN vouchers v ON v.code = s.voucher_code
      WHERE s.arrival = ? AND s.voucher_code IS NOT NULL AND s.status != 'cancelado'`
  ).all(d);

  const openFeedback = db.prepare("SELECT COUNT(*) AS n FROM feedback WHERE status='aberto'").get().n;
  const rooms = allRooms();
  const roomCounts = rooms.reduce((acc, r) => ((acc[r.hk_status] = (acc[r.hk_status] || 0) + 1), acc), {});

  res.render("rececao/painel", {
    title: "Receção",
    d,
    prev: addDays(d, -1),
    next: addDays(d, 1),
    arrivals,
    departures,
    inHouse,
    hkRequests,
    followups,
    lastHandover,
    vouchersToday,
    openFeedback,
    rooms,
    roomCounts,
    hkTypes: HK_REQUESTS,
    msg: req.query.msg || null,
  });
});

// --- Estadias (movimentos) -----------------------------------------------
router.get("/estadias", (req, res) => {
  const from = req.query.from || addDays(today(), -3);
  const to = req.query.to || addDays(today(), 14);
  const stays = db.prepare(
    `SELECT ${stayCols} FROM stays s LEFT JOIN rooms r ON r.id = s.room_id
      WHERE s.departure >= ? AND s.arrival <= ? ORDER BY s.arrival, r.number`
  ).all(from, to);
  res.render("rececao/estadias", { title: "Estadias", stays, from, to, rooms: allRooms() });
});

router.post("/estadias", (req, res) => {
  const b = req.body;
  const back = b.back || "/rececao";
  if (!b.arrival || !b.departure || b.departure <= b.arrival) {
    return res.redirect(back + (back.includes("?") ? "&" : "?") + "msg=" + encodeURIComponent("Datas inválidas: a saída tem de ser depois da chegada."));
  }
  if (b.room_id) {
    const clash = db.prepare(
      `SELECT s.host_ref FROM stays s WHERE s.room_id = ? AND s.status IN ('previsto','em_casa')
         AND s.arrival < ? AND s.departure > ?`
    ).get(Number(b.room_id), b.departure, b.arrival);
    if (clash) {
      return res.redirect(back + (back.includes("?") ? "&" : "?") + "msg=" + encodeURIComponent(`Atenção: essa unidade já tem estadia nessas datas (reserva ${clash.host_ref || "sem ref."}). Não foi gravado.`));
    }
  }
  db.prepare(
    `INSERT INTO stays (room_id, host_ref, arrival, departure, adults, children, eta, voucher_code, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    b.room_id ? Number(b.room_id) : null,
    clean(b.host_ref),
    b.arrival,
    b.departure,
    Number(b.adults) || 1,
    Number(b.children) || 0,
    clean(b.eta),
    clean(b.voucher_code)?.toUpperCase() || null,
    clean(b.notes)
  );
  res.redirect(back);
});

router.post("/estadias/:id/checkin", (req, res) => {
  const stay = db.prepare("SELECT * FROM stays WHERE id=?").get(req.params.id);
  if (stay) {
    const roomId = req.body.room_id ? Number(req.body.room_id) : stay.room_id;
    db.prepare("UPDATE stays SET status='em_casa', room_id=?, checkin_at=? WHERE id=?").run(roomId, nowLisbon(), stay.id);
  }
  res.redirect(req.get("referer") || "/rececao");
});

router.post("/estadias/:id/checkout", (req, res) => {
  const stay = db.prepare("SELECT * FROM stays WHERE id=?").get(req.params.id);
  if (stay) {
    const payment = pick(req.body.payment, ["pendente", "pago"], stay.payment);
    db.transaction(() => {
      db.prepare("UPDATE stays SET status='saiu', payment=?, checkout_at=? WHERE id=?").run(payment, nowLisbon(), stay.id);
      // Coordenação com o housekeeping: a unidade passa a "por limpar".
      if (stay.room_id) {
        db.prepare("UPDATE rooms SET hk_status='dirty', updated=datetime('now') WHERE id=?").run(stay.room_id);
      }
      if (payment === "pendente") {
        const room = stay.room_id ? db.prepare("SELECT number FROM rooms WHERE id=?").get(stay.room_id) : null;
        db.prepare("INSERT INTO followups (text, owner) VALUES (?, ?)").run(
          `Pagamento pendente após check-out · ${room ? room.number : "s/ unidade"} · reserva ${stay.host_ref || "s/ ref."}`,
          "Receção"
        );
      }
    })();
  }
  res.redirect(req.get("referer") || "/rececao");
});

router.post("/estadias/:id/undo", (req, res) => {
  db.prepare("UPDATE stays SET status='previsto', checkin_at=NULL, checkout_at=NULL WHERE id=?").run(req.params.id);
  res.redirect(req.get("referer") || "/rececao");
});

router.post("/estadias/:id/cancel", (req, res) => {
  db.prepare("UPDATE stays SET status='cancelado' WHERE id=?").run(req.params.id);
  res.redirect(req.get("referer") || "/rececao");
});

router.post("/estadias/:id/delete", (req, res) => {
  db.prepare("DELETE FROM stays WHERE id=?").run(req.params.id);
  res.redirect(req.get("referer") || "/rececao/estadias");
});

// --- Coordenação com o housekeeping ---------------------------------------
router.post("/hk", (req, res) => {
  const b = req.body;
  const room = b.room_id ? db.prepare("SELECT id, number FROM rooms WHERE id=?").get(Number(b.room_id)) : null;
  const type = clean(b.type) || "Pedido";
  db.prepare(
    `INSERT INTO tasks (title, detail, type, priority, room_id, due) VALUES (?, ?, 'housekeeping', ?, ?, ?)`
  ).run(
    room ? `${type} · ${room.number}` : type,
    clean(b.detail),
    pick(b.priority, ["low", "normal", "high"], "normal"),
    room ? room.id : null,
    b.due || today()
  );
  res.redirect(req.get("referer") || "/rececao");
});

router.post("/hk/room/:id", (req, res) => {
  const status = pick(req.body.status, ["clean", "dirty", "in_progress", "out_of_service"], null);
  if (status) db.prepare("UPDATE rooms SET hk_status=?, updated=datetime('now') WHERE id=?").run(status, req.params.id);
  res.redirect(req.get("referer") || "/rececao");
});

router.use("/turnos", turnos);
router.use("/feedback", feedback);
router.use("/vouchers", vouchers);
router.use("/cotacoes", cotacoes);

export default router;
