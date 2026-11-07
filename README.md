# 🌱 Gandum OS

The operating system for **Gandum Village Conscious Hotel** — a calm, simple web
app to run day-to-day operations.

It is a **hub**: one screen that gathers what matters from the tools Gandum
already uses, so you stop hopping between apps.

## What it does today

- **🌳 Today (the hub)** — your morning screen, pulling live from connected tools:
  - **Notion** — today's priorities from the daily log, your 8 departments, places & records.
  - **Google Workspace** — today's calendar; flagged-email view ready.
  - **Asana** — your open/overdue tasks.
  - **On the books** — revenue & nights (from Clever, via your Notion daily log).
  - Labeled **"Connect" slots** for HOST PMS (arrivals/departures) and UMAI/POS (restaurant), ready to light up once we add their keys.
- **🛎️ Receção** (`/rececao`) — o balcão do dia-a-dia, em português:
  - **Painel do dia** — chegadas, saídas e quem está em casa; **check-in / check-out** com um clique.
    No check-out a unidade passa sozinha a *Por limpar*; se a conta fica por pagar, abre-se um pendente.
  - **Coordenação com o housekeeping** — pedidos (prioridade para chegada, cama extra, berço, toalhas…)
    e estado de cada unidade, partilhados com a página Housekeeping.
  - **Passagem de turno** — as 6 secções da SOP-124 (Feito · Por fazer · Hóspedes · Caixa · Manutenção/HK · Recados),
    pendentes que ficam abertos até FEITO / PAGO / Entregue, e texto pronto a copiar para o email / diário 6.0.2.
  - **Feedback de clientes** — positivo/neutro/negativo por tema e canal; negativos ficam em aberto até resposta.
  - **Vouchers, permutas e cortesias** (Notion 6.6) — registar, validar pelo código e marcar *voucher presente*
    (usado), com bloqueio de vouchers caducados ou já usados.
  - **Cotações** — Quartos da Terra / Casas do Monte, extras e desconto; email PT ou EN gerado e aberto no
    programa de email com um clique.
  - Regra da casa: **sem nomes nem dados pessoais de hóspedes** — identifica-se tudo por unidade e n.º de reserva do HOST.
- **🛏️ Housekeeping**, **🔧 Tasks**, **👥 Staff** — simple built-in tools for anything not yet covered by a connected system.

### How data gets in (two phases)

1. **Refresh (now):** Claude reads your connected tools and writes a local
   snapshot, `data/hub.json`. This file is **git-ignored** — your real numbers,
   HR notes and guest data never get committed or uploaded.
2. **Live (next):** each tool connects directly so the hub updates itself.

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
  routes/rececao/      front office: painel, estadias, turnos, feedback, vouchers, cotações
  views/               EJS pages + shared header/footer (views/rececao/ for the front office)
public/css/style.css   styling
data/                  the SQLite database (git-ignored)
```

## Roadmap

Built so far: **the hub** (Today screen) connected to **Notion + Google + Asana**,
plus a built-in **Housekeeping / Tasks / Staff** core.

Next candidates, in rough order:

1. **🛎️ HOST PMS** — arrivals/departures & live On-The-Books (needs an API key from the vendor).
2. **🍽️ UMAI + POS** — restaurant covers and sales (needs keys).
3. **⚡ Live updates** — move from manual refresh to tools updating the hub themselves.
4. **🌐 Hosting** — put it online so you open it from a link on any device.
5. **🔐 Login & roles** — manager vs. staff views.
6. **🌱 Sustainability** — the "conscious" layer: energy / water / waste tracking.

Tell me which to build next and we'll extend it.
