# LabGrid React website

LabGrid is a Computer Lab Fault Reporting and PC Status Management System. This is the Option B coded front end for the CS 301 Intro to HCI project.

## Run locally

Requirements: Node.js 18 or newer and npm.

```bash
npm install
npm run dev
```

Open the local address printed by Vite, normally:

```text
http://127.0.0.1:5173/#/s1
```

## Build check

```bash
npm run build
npm run preview
```

Open the preview address printed by Vite, normally:

```text
http://127.0.0.1:4173/#/s1
```

## Demo flow

1. S1 Login: sign in as Student.
2. S2 Dashboard: open CS Lab 3 Map.
3. S3 Lab Map: select PC-23, or use Report fault directly on its tile.
4. S4 PC Details: confirm PC-23, Row C, Seat 23.
5. S5 Report Fault: Hardware, Display not working, High priority, Submit Fault Report.
6. S6 Ticket Details: ticket LAB-1042 is Open with a status timeline.
7. Submit the same fault again to see the duplicate-ticket error state.
8. On S6, select the Resolved filter before resolving a ticket to see the empty state.

## Notes

- Sample data only. No live back end is connected in this Option B prototype.
- Defined back end: Python FastAPI with PostgreSQL tables Users, Labs, PCs, Fault Tickets and Status History.
- Screenshots of S2 Dashboard and S3 Lab Map are in `docs/screenshots/`.
