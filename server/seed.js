// seed.js - Insert 10 realistic tasks. Run: npm run seed
// Plain English: clear table, insert 10 rows, print count.
const db = require('./db');

const tasks = [
  ['Design landing page hero', 'active', '2026-12-03'],
  ['Write launch email', 'active', '2026-12-04'],
  ['Fix mobile nav overlap', 'active', '2026-12-02'],
  ['Review pricing page', 'active', '2026-12-05'],
  ['Publish blog post', 'done', '2026-11-28'],
  ['Update team docs', 'done', '2026-11-29'],
  ['Prepare demo for investors', 'active', '2026-12-08'],
  ['Test checkout flow', 'active', '2026-12-06'],
  ['Update privacy policy', 'done', '2026-11-25'],
  ['Plan December content calendar', 'active', '2026-12-10'],
];

db.prepare('DELETE FROM tasks').run();
const insert = db.prepare('INSERT INTO tasks (title, status, due_date) VALUES (?, ?, ?)');
for (const t of tasks) insert.run(...t);
const count = db.prepare('SELECT COUNT(*) AS n FROM tasks').get().n;
console.log(`Seeded ${count} tasks.`);