// Seeds Gandum OS with sample data so you can see it working immediately.
// Run with: npm run seed   (safe to re-run; it clears existing rows first)
import db from "./db.js";

const today = new Date().toISOString().slice(0, 10);

db.exec("DELETE FROM shifts; DELETE FROM tasks; DELETE FROM rooms; DELETE FROM staff;");

const insStaff = db.prepare("INSERT INTO staff (name, role, phone) VALUES (?, ?, ?)");
const staffIds = {};
for (const [name, role, phone] of [
  ["Amara (You)", "manager", "—"],
  ["Budi", "staff", "0812-1111"],
  ["Citra", "staff", "0812-2222"],
  ["Dewi", "staff", "0812-3333"],
]) {
  staffIds[name] = insStaff.run(name, role, phone).lastInsertRowid;
}

const insRoom = db.prepare(
  "INSERT INTO rooms (number, name, capacity, hk_status, assigned_to) VALUES (?, ?, ?, ?, ?)"
);
insRoom.run("101", "Rice Field View", 2, "dirty", staffIds["Budi"]);
insRoom.run("102", "Garden Suite", 3, "in_progress", staffIds["Citra"]);
insRoom.run("103", "Bamboo Room", 2, "clean", null);
insRoom.run("201", "Sunrise Loft", 4, "dirty", null);
insRoom.run("202", "Lotus Suite", 2, "clean", null);
insRoom.run("203", "Mountain Retreat", 2, "out_of_service", null);

const insTask = db.prepare(
  `INSERT INTO tasks (title, detail, type, priority, room_id, assigned_to, due)
   VALUES (?, ?, ?, ?, ?, ?, ?)`
);
const room201 = db.prepare("SELECT id FROM rooms WHERE number='201'").get().id;
const room203 = db.prepare("SELECT id FROM rooms WHERE number='203'").get().id;
insTask.run("Fix leaking tap", "Bathroom sink drips overnight.", "maintenance", "high", room203, staffIds["Budi"], today);
insTask.run("Restock welcome teas", "Local hibiscus & lemongrass blend.", "general", "normal", null, staffIds["Dewi"], today);
insTask.run("Deep clean after checkout", null, "housekeeping", "normal", room201, null, today);
insTask.run("Service the e-bikes", "Monthly check on guest bicycles.", "maintenance", "low", null, null, null);

const insShift = db.prepare(
  "INSERT INTO shifts (staff_id, date, start_time, end_time, role) VALUES (?, ?, ?, ?, ?)"
);
insShift.run(staffIds["Budi"], today, "07:00", "15:00", "Housekeeping");
insShift.run(staffIds["Citra"], today, "07:00", "15:00", "Housekeeping");
insShift.run(staffIds["Dewi"], today, "14:00", "22:00", "Front desk");

console.log("✅ Seeded Gandum OS with sample staff, rooms, tasks, and shifts.");
