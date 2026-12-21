import { getDb } from './db.js';
import { seedDatabase } from './seedData.js';
import { createApp } from './app.js';

const PORT = Number(process.env.PORT || 3001);

const db = getDb();
seedDatabase(db);

const app = createApp(db);

app.listen(PORT, () => {
  console.log(`ICT Foundations server listening on http://localhost:${PORT}`);
});
