// Seeds Gandum OS with sample data so you can see it working immediately.
// Run with: npm run seed   (safe to re-run; it clears existing rows first)
//
// Unidades: 18 Quartos da Terra no Claustro (QT01–QT18) e as Casas do Monte
// 1, 2 e 3 (CM1–CM3). Ajusta a numeração à que a equipa usa no HOST.
// Os dados da receção são FICTÍCIOS e sem nomes de hóspedes.
import db from "./db.js";

const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Lisbon" }).format(new Date());
const day = (n) => {
  const d = new Date(today + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

db.exec(`
  DELETE FROM followups; DELETE FROM handovers; DELETE FROM feedback; DELETE FROM vouchers;
  DELETE FROM quotes; DELETE FROM stays;
  DELETE FROM shifts; DELETE FROM tasks; DELETE FROM rooms; DELETE FROM staff;
`);

// --- Equipa ----------------------------------------------------------------
const insStaff = db.prepare("INSERT INTO staff (name, role, phone) VALUES (?, ?, ?)");
const staffIds = {};
for (const [name, role] of [
  ["Patrícia", "manager"],
  ["Constança", "manager"],
  ["Cândida", "staff"],
  ["Lavínia", "staff"],
  ["Manuela", "manager"],
]) {
  staffIds[name] = insStaff.run(name, role, null).lastInsertRowid;
}

// --- Unidades ----------------------------------------------------------------
const insRoom = db.prepare("INSERT INTO rooms (number, name, capacity, hk_status) VALUES (?, ?, ?, ?)");
const roomIds = {};
const hk = ["clean", "clean", "dirty", "clean", "in_progress", "clean", "dirty", "clean", "clean", "clean",
  "clean", "dirty", "clean", "clean", "clean", "out_of_service", "clean", "clean"];
for (let i = 1; i <= 18; i++) {
  const num = `QT${String(i).padStart(2, "0")}`;
  roomIds[num] = insRoom.run(num, `Quarto da Terra ${i}`, 2, hk[i - 1]).lastInsertRowid;
}
for (let i = 1; i <= 3; i++) {
  roomIds[`CM${i}`] = insRoom.run(`CM${i}`, `Casa do Monte ${i}`, 4, i === 2 ? "dirty" : "clean").lastInsertRowid;
}

// --- Tarefas -----------------------------------------------------------------
const insTask = db.prepare(
  `INSERT INTO tasks (title, detail, type, priority, room_id, assigned_to, due) VALUES (?, ?, ?, ?, ?, ?, ?)`
);
insTask.run("Torneira a pingar", "Lavatório pinga durante a noite.", "maintenance", "high", roomIds.QT16, null, today);
insTask.run("Berço · CM1", "Chegada amanhã com bebé.", "housekeeping", "normal", roomIds.CM1, staffIds.Manuela, day(1));
insTask.run("Rever bicicletas dos hóspedes", "Verificação mensal.", "maintenance", "low", null, null, null);

// --- Estadias (fictícias, sem nomes) --------------------------------------------
const insStay = db.prepare(
  `INSERT INTO stays (room_id, host_ref, arrival, departure, adults, children, eta, voucher_code, notes, status, payment, checkin_at)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
);
insStay.run(roomIds.QT03, "H-10231", today, day(2), 2, 0, "16:00", null, "Aniversário: postal no quarto", "previsto", "pendente", null);
insStay.run(roomIds.QT07, "H-10232", today, day(1), 2, 0, "18:30", "GV2026-014", "Vegetariana", "previsto", "pendente", null);
insStay.run(roomIds.CM2, "H-10240", today, day(4), 4, 2, "15:00", null, "Pet (cão pequeno) · berço", "previsto", "pendente", null);
insStay.run(null, "H-10245", today, day(3), 2, 0, null, null, null, "previsto", "pendente", null);
insStay.run(roomIds.QT01, "H-10190", day(-2), today, 2, 0, null, null, null, "em_casa", "pago", `${day(-2)} 15:20`);
insStay.run(roomIds.QT05, "H-10201", day(-1), today, 2, 0, null, null, "Pediu fatura com NIF de empresa", "em_casa", "pendente", `${day(-1)} 17:05`);
insStay.run(roomIds.QT10, "H-10210", day(-1), day(2), 1, 0, null, null, null, "em_casa", "pendente", `${day(-1)} 19:40`);
insStay.run(roomIds.CM3, "H-10180", day(-3), day(1), 3, 0, null, "OFGV2026007", "Permuta Natal", "em_casa", "pendente", `${day(-3)} 16:10`);
insStay.run(roomIds.QT04, "H-10260", day(1), day(3), 2, 0, "15:30", null, null, "previsto", "pendente", null);

// --- Vouchers ---------------------------------------------------------------------
const insV = db.prepare(
  `INSERT INTO vouchers (code, kind, counterpart, service, value, issued, valid_until, doc_ref, authorized_by, status, used_at, used_ref)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
);
insV.run("GV2026-014", "unica", "Compra no site", "1 noite p/ 2 c/ pequeno-almoço", 180, day(-60), day(670), "FR 2026/412", null, "emitido", null, null);
insV.run("GV2026-009", "multipla", "Compra no site", "Gift card alojamento", 150, day(-200), day(530), "RC 2026/88", null, "emitido", null, null);
insV.run("OFGV2026007", "permuta", "Hotel parceiro (4★)", "2 noites p/ 2 pessoas", null, day(-30), day(150), null, "Constança", "emitido", null, null);
insV.run("GV2025-031", "unica", "Compra no site", "Massagem 60 min", 75, day(-400), day(-35), "FR 2025/990", null, "emitido", null, null);
insV.run("GV2026-002", "unica", "Compra no site", "2 noites p/ 2 c/ pequeno-almoço", 340, day(-150), day(580), "FR 2026/77", null, "usado", `${day(-20)} 15:40`, "H-09877");

// --- Passagem de turno ------------------------------------------------------------
const h = db.prepare(
  `INSERT INTO handovers (date, shift, author, feito, por_fazer, hospedes, caixa, manutencao, recados, created)
   VALUES (?, 'segundo', 'L.', ?, ?, ?, ?, ?, ?, ?)`
).run(
  day(-1),
  "Check-ins QT05 e QT10 feitos. Fecho de caixa sem diferenças.",
  "Fatura com NIF de empresa para QT05 — falta o NIF (cliente envia de manhã).",
  "QT05: pediu fatura de empresa. CM3: permuta de Natal — faturar à saída como permuta, nunca como reserva a 0 €.",
  "QT05 com pagamento pendente para amanhã.",
  "QT16 torneira a pingar (Asana MAN//). CM2 por limpar — chegada amanhã às 15h.",
  "Nada",
  `${day(-1)} 23:55`
);
const insF = db.prepare("INSERT INTO followups (handover_id, text, owner) VALUES (?, ?, ?)");
insF.run(h.lastInsertRowid, "Pedir NIF e emitir fatura QT05", "Primeiro turno");
insF.run(h.lastInsertRowid, "Confirmar com a Manuela que CM2 fica pronta até às 15h", "Primeiro turno");

// --- Feedback -------------------------------------------------------------------------
const insFb = db.prepare(
  `INSERT INTO feedback (date, room_id, host_ref, channel, sentiment, category, text, action, status, author)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
);
insFb.run(day(-1), roomIds.QT01, "H-10190", "Balcão", "positivo", "Pequeno-almoço", "Adoraram o pão e os ovos da quinta.", null, "resolvido", "C.");
insFb.run(day(-1), roomIds.QT10, "H-10210", "Balcão", "negativo", "Ruído", "Barulho do sistema de rega às 6h.", "Passado à manutenção.", "aberto", "L.");
insFb.run(day(-5), null, null, "Email", "neutro", "Restaurante / Provenance", "Gostava de mais opções sem glúten ao jantar.", "Enviado à Constança para o briefing F&B.", "resolvido", "C.");

// --- Cotação ----------------------------------------------------------------------------
db.prepare(
  `INSERT INTO quotes (client_name, client_email, lang, arrival, departure, adults, children, rooms_qty, rooms_price,
     houses_qty, houses_price, extras_desc, extras_value, discount_pct, valid_until, notes, author, status)
   VALUES (?, ?, 'en', ?, ?, 4, 0, 2, 165, 0, 0, 'Welcome dinner at Provenance (4 pax)', 220, 0, ?, 'Breakfast is included.', 'Cândida', 'rascunho')`
).run("Sample Client", "client@example.com", day(20), day(22), day(7));

console.log("✅ Gandum OS: dados de exemplo carregados (unidades, equipa, receção).");
