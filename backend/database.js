import initSqlJs from 'sql.js';
import { writeFileSync, readFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const DB_PATH = join(__dirname, 'transpovision.db');

let db = null;

// Initialize database
export async function initDatabase() {
  try {
    const SQL = await initSqlJs();
    
    // Load existing database or create new one
    if (existsSync(DB_PATH)) {
      try {
        const buffer = readFileSync(DB_PATH);
        db = new SQL.Database(buffer);
        console.log(`✅ Database loaded from file: ${DB_PATH}`);
      } catch (loadErr) {
        console.error('⚠️ Error loading database file, creating new one:', loadErr);
        db = new SQL.Database();
        console.log('✅ New database created (file was corrupted)');
      }
    } else {
      db = new SQL.Database();
      console.log('✅ New database created');
    }

    // Create tables
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        email TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS vehicles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        device_id TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        lat REAL DEFAULT 24.8607,
        lon REAL DEFAULT 67.0011,
        speed INTEGER DEFAULT 0,
        status TEXT DEFAULT 'idle',
        last_update DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS alerts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        vehicle_id INTEGER,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        type TEXT DEFAULT 'info',
        severity TEXT DEFAULT 'medium',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        resolved INTEGER DEFAULT 0,
        FOREIGN KEY (vehicle_id) REFERENCES vehicles(id)
      )
    `);

    // Insert sample vehicles if table is empty
    const vehicleCount = db.exec('SELECT COUNT(*) as count FROM vehicles');
    const count = vehicleCount.length > 0 && vehicleCount[0].values && vehicleCount[0].values.length > 0 
      ? vehicleCount[0].values[0][0] 
      : 0;
    
    if (count === 0) {
      const vehicles = [
        ['veh-001', 'Bus 12', 24.86, 67.01, 42, 'ok'],
        ['veh-002', 'Van 7', 24.857, 67.005, 0, 'idle'],
        ['veh-003', 'Truck 3', 24.862, 67.002, 55, 'ok'],
        ['veh-004', 'Bus 15', 24.855, 67.008, 38, 'ok'],
        ['veh-005', 'Van 9', 24.863, 67.003, 0, 'idle'],
        ['veh-006', 'Bus 20', 24.865, 67.012, 50, 'ok'],
        ['veh-007', 'Truck 5', 24.860, 67.006, 35, 'ok'],
        ['veh-008', 'Van 12', 24.858, 67.009, 0, 'idle'],
        ['veh-009', 'Bus 18', 24.861, 67.004, 45, 'ok'],
        ['veh-010', 'Truck 8', 24.864, 67.011, 60, 'ok'],
        ['veh-011', 'Van 15', 24.859, 67.007, 0, 'idle'],
        ['veh-012', 'Bus 25', 24.866, 67.013, 40, 'ok']
      ];

      const stmt = db.prepare('INSERT INTO vehicles (device_id, name, lat, lon, speed, status) VALUES (?, ?, ?, ?, ?, ?)');
      vehicles.forEach(vehicle => {
        stmt.run(vehicle);
      });
      stmt.free();
      
      // Save database
      saveDatabase();
      console.log('✅ Sample vehicles inserted');
    }

    // Insert sample alerts if table is empty
    const alertCount = db.exec('SELECT COUNT(*) as count FROM alerts');
    const alertCountValue = alertCount.length > 0 && alertCount[0].values && alertCount[0].values.length > 0 
      ? alertCount[0].values[0][0] 
      : 0;
    
    if (alertCountValue === 0) {
      const alerts = [
        [1, 'Overspeed Alert: Bus 12', 'Vehicle exceeded 100 km/h for more than 2 minutes. Current speed: 105 km/h', 'speed', 'high'],
        [2, 'Idle Alert: Van 7', 'Vehicle has been stationary for 40 minutes at location 24.857, 67.005', 'idle', 'medium'],
        [3, 'Route Deviation: Truck 3', 'Vehicle deviated from planned route by more than 500 meters', 'route', 'medium'],
        [4, 'Low Fuel: Bus 15', 'Fuel level below 15%. Please refuel soon.', 'fuel', 'high']
      ];

      const stmt = db.prepare('INSERT INTO alerts (vehicle_id, title, description, type, severity) VALUES (?, ?, ?, ?, ?)');
      alerts.forEach(alert => {
        stmt.run(alert);
      });
      stmt.free();
      
      // Save database
      saveDatabase();
      console.log('✅ Sample alerts inserted');
    }

    console.log('✅ Database initialized successfully');
  } catch (error) {
    console.error('❌ Database initialization error:', error);
    throw error;
  }
}

// Save database to file
export function saveDatabase() {
  if (db) {
    try {
      const data = db.export();
      const buffer = Buffer.from(data);
      writeFileSync(DB_PATH, buffer);
      console.log(`💾 Database saved to ${DB_PATH}`);
      return true;
    } catch (error) {
      console.error('❌ Error saving database:', error);
      throw error; // Throw error so caller knows save failed
    }
  } else {
    throw new Error('Database not initialized');
  }
}

// Get database instance
export function getDatabase() {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
}

// Helper function to convert SQL result to array of objects
export function sqlToObjects(result) {
  if (!result || result.length === 0) return [];
  
  const columns = result[0].columns;
  const values = result[0].values;
  
  return values.map(row => {
    const obj = {};
    columns.forEach((col, index) => {
      obj[col] = row[index];
    });
    return obj;
  });
}

// Helper function to get single row
export function sqlToObject(result) {
  const objects = sqlToObjects(result);
  return objects.length > 0 ? objects[0] : null;
}
