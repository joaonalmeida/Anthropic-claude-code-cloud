# 🌱 Gandum OS

The operating system for **Gandum Village Conscious Hotel** — a calm, simple web
app to run day-to-day operations.

This is **v0.1**, focused on **Operations & Staff**. It's built to grow into a
full hotel OS over time (see the roadmap below).

## What it does today

- **🏠 Dashboard** — today at a glance: rooms to clean, open tasks, who's on shift.
- **🛏️ Housekeeping** — a room board: clean / dirty / in progress / out of service, assignable to staff.
- **🔧 Tasks** — maintenance, housekeeping follow-ups, and general to-dos with priority, room, assignee, due date.
- **👥 Staff** — your team directory with manager/staff roles.

## Tech (chosen for simplicity)

- **Node.js + Express** web server, **EJS** templates — no build step.
- **SQLite** (one portable file in `data/gandum.db`) — no separate database to run; works offline on a single laptop.
- Plain HTML/CSS — easy for anyone to read and adjust.

## Run it

```bash
npm install          # one-time
npm run seed         # optional: load sample data to explore
npm start            # then open http://localhost:3000
```

For development with auto-reload: `npm run dev`.

Your data lives in `data/gandum.db`. Back up that single file and you've backed
up everything. (It's git-ignored so real hotel data never gets committed.)

## Project structure

```
src/
  server.js            app entry + routing
  db.js                SQLite connection + schema (the data model)
  seed.js              sample data
  routes/              one file per module (dashboard, housekeeping, tasks, staff)
  views/               EJS pages + shared header/footer
public/css/style.css   styling
data/                  the SQLite database (git-ignored)
```

## Roadmap

Built so far: **Operations core** (dashboard, housekeeping, tasks, staff).

Next candidates, in rough order:

1. **🗓️ Shifts UI** — schema is ready; add a weekly scheduling view.
2. **✅ Checklists** — reusable daily routines (opening, closing, room turnover).
3. **🔐 Login & roles** — manager vs. staff permissions.
4. **🌱 Sustainability** — energy / water / waste tracking and reporting (the "conscious" layer).
5. **🛎️ Reservations** — bookings calendar & guest records.
6. **🧍 Guest portal** — self-service requests and info.

Tell me which to build next and we'll extend it.
