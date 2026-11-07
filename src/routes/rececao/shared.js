import db from "../../db.js";

// Data de hoje no fuso de Portugal (YYYY-MM-DD).
export function today() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Lisbon" }).format(new Date());
}

export function nowLisbon() {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Lisbon",
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date());
}

export function addDays(iso, n) {
  const d = new Date(iso + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function nights(arrival, departure) {
  const ms = new Date(departure + "T12:00:00Z") - new Date(arrival + "T12:00:00Z");
  return Math.max(0, Math.round(ms / 86400000));
}

export function ptDate(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

export function allRooms() {
  return db.prepare("SELECT id, number, name, hk_status FROM rooms ORDER BY number").all();
}

export const clean = (v) => (typeof v === "string" && v.trim() ? v.trim() : null);
export const pick = (v, allowed, fallback) => (allowed.includes(v) ? v : fallback);

export const LABELS = {
  hk: { clean: "Limpo", dirty: "Por limpar", in_progress: "Em limpeza", out_of_service: "Fora de serviço" },
  stay: { previsto: "Previsto", em_casa: "Em casa", saiu: "Saiu", cancelado: "Cancelado" },
  shift: { primeiro: "Primeiro turno (7h)", intermedio: "Turno intermédio", segundo: "Segundo turno (15h–00h)" },
  voucherKind: {
    unica: "Voucher cliente · finalidade única",
    multipla: "Voucher cliente · valor (finalidade múltipla)",
    permuta: "Permuta",
    cortesia: "Cortesia",
  },
  voucherStatus: { emitido: "Emitido", usado: "Usado", caducado: "Caducado" },
  quoteStatus: { rascunho: "Rascunho", enviada: "Enviada", aceite: "Aceite", recusada: "Recusada" },
};

export const FEEDBACK_CHANNELS = ["Balcão", "Email", "Telefone", "WhatsApp", "Review online", "Questionário", "Outro"];
export const FEEDBACK_CATEGORIES = ["Quarto", "Limpeza", "Restaurante / Provenance", "Pequeno-almoço", "Equipa", "Instalações / piscina", "Experiências", "Ruído", "Preço / faturação", "Outro"];
export const HK_REQUESTS = ["Preparar quarto para chegada (prioridade)", "Cama extra", "Berço", "Toalhas / amenities", "Limpeza durante a estadia", "Kit pet", "Arrumar após saída antecipada", "Outro"];

// Expõe utilitários a todas as vistas da receção.
export function locals(req, res, next) {
  Object.assign(res.locals, { LABELS, ptDate, nights, today: today() });
  next();
}
