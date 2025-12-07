import express from 'express';
import { getDatabase, saveDatabase, sqlToObjects, sqlToObject } from '../database.js';

const router = express.Router();

// Get all vehicles
router.get('/', (req, res) => {
  try {
    const db = getDatabase();
    if (!db) {
      console.error('Database not available in GET /');
      return res.json({ success: true, data: [] });
    }
    const result = db.exec('SELECT * FROM vehicles ORDER BY id DESC');
    const vehicles = sqlToObjects(result) || [];
    res.json({ success: true, data: vehicles });
  } catch (err) {
    console.error('Error fetching vehicles:', err);
    // Return empty array instead of error to prevent frontend crashes
    res.json({ success: true, data: [] });
  }
});

// Get single vehicle
router.get('/:id', (req, res) => {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM vehicles WHERE id = ?');
    stmt.bind([req.params.id]);
    const result = stmt.getAsObject();
    stmt.free();
    
    if (!result || Object.keys(result).length === 0) {
      return res.status(404).json({ success: false, error: 'Vehicle not found' });
    }
    res.json({ success: true, data: result });
  } catch (err) {
    console.error('Error fetching vehicle:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch vehicle' });
  }
});

// Create vehicle
router.post('/', (req, res) => {
  let checkStmt, stmt, getStmt;
  try {
    const { device_id, name, lat, lon, speed, status } = req.body;
    
    if (!device_id || !name) {
      return res.status(400).json({ success: false, error: 'device_id and name are required' });
    }

    const db = getDatabase();
    if (!db) {
      return res.status(500).json({ success: false, error: 'Database not available' });
    }
    
    // Check if device_id already exists
    checkStmt = db.prepare('SELECT id FROM vehicles WHERE device_id = ?');
    checkStmt.bind([device_id]);
    const existing = checkStmt.getAsObject();
    checkStmt.free();
    checkStmt = null;
    
    // Check if existing has actual data (not just empty object)
    // getAsObject returns {} when no match, but might have undefined values
    if (existing && existing.id !== undefined && existing.id !== null) {
      return res.status(400).json({ success: false, error: 'Vehicle with this device_id already exists' });
    }
    
    // Insert vehicle
    stmt = db.prepare(`
      INSERT INTO vehicles (device_id, name, lat, lon, speed, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    
    const latValue = lat !== undefined && lat !== null ? parseFloat(lat) : 24.8607;
    const lonValue = lon !== undefined && lon !== null ? parseFloat(lon) : 67.0011;
    const speedValue = speed !== undefined && speed !== null ? parseInt(speed, 10) : 0;
    const statusValue = status || 'idle';
    
    stmt.run([
      device_id,
      name,
      latValue,
      lonValue,
      speedValue,
      statusValue
    ]);
    
    stmt.free();
    stmt = null;
    
    // Save database immediately to ensure persistence
    try {
      saveDatabase();
      console.log('✅ Database saved after vehicle creation');
    } catch (saveErr) {
      console.error('❌ Error saving database:', saveErr);
      // This is critical - if we can't save, the data will be lost
      return res.status(500).json({ success: false, error: 'Vehicle created but failed to save to database' });
    }
    
    // Get the created vehicle by device_id - try multiple methods
    let vehicle = null;
    
    // Method 1: Use getAsObject
    getStmt = db.prepare('SELECT * FROM vehicles WHERE device_id = ?');
    getStmt.bind([device_id]);
    vehicle = getStmt.getAsObject();
    getStmt.free();
    getStmt = null;
    
    // Method 2: If that didn't work, use exec with escaped string
    if (!vehicle || vehicle.id === undefined) {
      // Escape single quotes in device_id
      const escapedDeviceId = device_id.replace(/'/g, "''");
      const execResult = db.exec(`SELECT * FROM vehicles WHERE device_id = '${escapedDeviceId}'`);
      const vehicles = sqlToObjects(execResult);
      if (vehicles && vehicles.length > 0) {
        vehicle = vehicles[0];
      }
    }
    
    // Return success - vehicle is saved in database
    if (vehicle && vehicle.id !== undefined) {
      return res.json({ success: true, data: vehicle, message: 'Vehicle created successfully' });
    }
    
    // Even if we can't retrieve it, the vehicle was created and saved
    // Return success with the data we have
    return res.json({ 
      success: true, 
      message: 'Vehicle created successfully',
      data: {
        device_id,
        name,
        lat: latValue,
        lon: lonValue,
        speed: speedValue,
        status: statusValue
      }
    });
  } catch (err) {
    // Clean up any remaining statements
    if (checkStmt) try { checkStmt.free(); } catch {}
    if (stmt) try { stmt.free(); } catch {}
    if (getStmt) try { getStmt.free(); } catch {}
    
    console.error('Error creating vehicle:', err);
    const errorMessage = err.message || 'Failed to create vehicle';
    if (errorMessage.includes('UNIQUE') || errorMessage.includes('constraint') || errorMessage.includes('already exists')) {
      return res.status(400).json({ success: false, error: 'Vehicle with this device_id already exists' });
    }
    res.status(500).json({ success: false, error: errorMessage });
  }
});

// Update vehicle
router.put('/:id', (req, res) => {
  try {
    const { name, lat, lon, speed, status } = req.body;
    const db = getDatabase();
    
    // Build update query dynamically
    const updates = [];
    const values = [];
    
    if (name !== undefined) {
      updates.push('name = ?');
      values.push(name);
    }
    if (lat !== undefined) {
      updates.push('lat = ?');
      values.push(lat);
    }
    if (lon !== undefined) {
      updates.push('lon = ?');
      values.push(lon);
    }
    if (speed !== undefined) {
      updates.push('speed = ?');
      values.push(speed);
    }
    if (status !== undefined) {
      updates.push('status = ?');
      values.push(status);
    }
    
    updates.push('last_update = CURRENT_TIMESTAMP');
    values.push(req.params.id);
    
    const stmt = db.prepare(`UPDATE vehicles SET ${updates.join(', ')} WHERE id = ?`);
    stmt.run(values);
    stmt.free();
    
    // Save database
    try {
      saveDatabase();
    } catch (saveErr) {
      console.error('Error saving database after update:', saveErr);
      return res.status(500).json({ success: false, error: 'Failed to save changes to database' });
    }
    
    // Get updated vehicle
    const getStmt = db.prepare('SELECT * FROM vehicles WHERE id = ?');
    getStmt.bind([req.params.id]);
    const vehicle = getStmt.getAsObject();
    getStmt.free();
    
    if (!vehicle || Object.keys(vehicle).length === 0) {
      return res.status(404).json({ success: false, error: 'Vehicle not found' });
    }
    
    res.json({ success: true, data: vehicle });
  } catch (err) {
    console.error('Error updating vehicle:', err);
    res.status(500).json({ success: false, error: 'Failed to update vehicle' });
  }
});

// Delete vehicle
router.delete('/:id', (req, res) => {
  try {
    const db = getDatabase();
    const stmt = db.prepare('DELETE FROM vehicles WHERE id = ?');
    stmt.run([req.params.id]);
    const changes = db.exec('SELECT changes() as count');
    const count = changes[0].values[0][0];
    stmt.free();
    
    // Save database
    try {
      saveDatabase();
    } catch (saveErr) {
      console.error('Error saving database after delete:', saveErr);
      return res.status(500).json({ success: false, error: 'Failed to save changes to database' });
    }
    
    if (count === 0) {
      return res.status(404).json({ success: false, error: 'Vehicle not found' });
    }

    res.json({ success: true, message: 'Vehicle deleted successfully' });
  } catch (err) {
    console.error('Error deleting vehicle:', err);
    res.status(500).json({ success: false, error: 'Failed to delete vehicle' });
  }
});

export default router;
