# The Pricing Table

Daljit Kaur's work and prices, on an actual table.

**Live website:** https://price-table-bk3p.vercel.app/

It began as a small HTML and CSS pricing table. Now it's a full website: see how each project works step by step, look at the 3D models, then choose a plan and watch it land on a 3D table. The quote adds itself up, and an enquiry gets packed in a box with the client's name on it.

**Front end:** React, Vite, Three.js (React Three Fiber)
**Back end:** Node.js functions on Vercel, PostgreSQL

## Change the prices
All plans, extras and prices are in `shared.js`. The website and the server both read that file.

## Run it
Needs Node.js 20.19 or newer.
```
npm install
npm run dev
```
Open http://localhost:3000. A small local database is created in `.data`, and the terminal shows an inbox password for that run. `npm test` checks the quotes and the inbox.

## Put it online
1. In Vercel, open the project, then **Storage**, and connect a Postgres database. One Neon database can serve several projects, because every table here starts with `work_`.
2. In **Settings, Environment Variables**, add `ADMIN_PASSWORD` with at least 12 characters.
3. Redeploy. Enquiries then arrive at `/#/inbox`.

Until a database is connected, the form tells visitors that their message hasn't been sent and lets them copy it.
