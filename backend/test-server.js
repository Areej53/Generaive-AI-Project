// Quick test to see if server can start
import { initDatabase } from "./database.js";

console.log('Testing database initialization...');
initDatabase()
  .then(() => {
    console.log('✅ Database test successful');
    process.exit(0);
  })
  .catch(err => {
    console.error('❌ Database test failed:', err);
    process.exit(1);
  });

