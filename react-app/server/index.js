import 'dotenv/config';
import app from './app.js';
import { getDb } from './db.js';

const port = Number(process.env.PORT || 5055);

try {
  await getDb();
  app.listen(port, () => {
    console.log(`Blog API running at http://localhost:${port}`);
  });
} catch (error) {
  console.error('Failed to connect to MongoDB:', error.message);
  process.exit(1);
}
