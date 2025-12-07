import express from 'express';
import { getDatabase, saveDatabase, sqlToObjects, sqlToObject } from '../database.js';

const router = express.Router();

// Get all alerts
router.get('/', (req, res) => {
  try {
    const { resolved } = req.query;
    const db = getDatabase();
    
    if (!db) {
      return res.json({ success: true, data: [] });
    }
    
    let query = `
      SELECT a.*, v.name as vehicle_name, v.device_id 
      FROM alerts a 
      LEFT JOIN vehicles v ON a.vehicle_id = v.id
    `;
    
    if (resolved !== undefined) {
      // Handle both string 'true'/'false' and boolean true/false
      const isResolved = resolved === 'true' || resolved === true || resolved === '1' || resolved === 1;
      query += ` WHERE a.resolved = ${isResolved ? 1 : 0}`;
    }
    
    query += ' ORDER BY a.created_at DESC';
    
    const result = db.exec(query);
    const alerts = sqlToObjects(result) || [];
    res.json({ success: true, data: alerts });
  } catch (err) {
    console.error('Error fetching alerts:', err);
    // Return empty array instead of error to prevent frontend crashes
    res.json({ success: true, data: [] });
  }
});

// Get single alert
router.get('/:id', (req, res) => {
  try {
    const db = getDatabase();
    const stmt = db.prepare(`
      SELECT a.*, v.name as vehicle_name, v.device_id 
      FROM alerts a 
      LEFT JOIN vehicles v ON a.vehicle_id = v.id 
      WHERE a.id = ?
    `);
    stmt.bind([req.params.id]);
    const result = stmt.getAsObject();
    stmt.free();
    
    if (!result || Object.keys(result).length === 0) {
      return res.status(404).json({ success: false, error: 'Alert not found' });
    }
    res.json({ success: true, data: result });
  } catch (err) {
    console.error('Error fetching alert:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch alert' });
  }
});

// Create alert
router.post('/', (req, res) => {
  let vehicleCheck, stmt, getStmt;
  try {
    const { vehicle_id, title, description, type, severity } = req.body;
    
    if (!title || !description) {
      return res.status(400).json({ success: false, error: 'title and description are required' });
    }

    const db = getDatabase();
    if (!db) {
      return res.status(500).json({ success: false, error: 'Database not available' });
    }
    
    // Validate vehicle_id if provided
    let validVehicleId = null;
    if (vehicle_id !== null && vehicle_id !== undefined && vehicle_id !== '') {
      // Convert to number if it's a string
      const vehicleIdNum = typeof vehicle_id === 'string' ? parseInt(vehicle_id, 10) : vehicle_id;
      if (!isNaN(vehicleIdNum) && vehicleIdNum > 0) {
        vehicleCheck = db.prepare('SELECT id FROM vehicles WHERE id = ?');
        vehicleCheck.bind([vehicleIdNum]);
        const vehicle = vehicleCheck.getAsObject();
        vehicleCheck.free();
        vehicleCheck = null;
        
        // Check if vehicle exists (has id property and it's not null/undefined)
        if (vehicle && vehicle.id !== undefined && vehicle.id !== null) {
          validVehicleId = vehicleIdNum;
        }
        // If vehicle_id provided but not found, we'll still create alert with null vehicle_id
      }
    }
    
    // Insert alert
    stmt = db.prepare(`
      INSERT INTO alerts (vehicle_id, title, description, type, severity)
      VALUES (?, ?, ?, ?, ?)
    `);
    
    stmt.run([
      validVehicleId || null,
      title,
      description,
      type || 'info',
      severity || 'medium'
    ]);
    
    stmt.free();
    stmt = null;
    
    // Save database immediately to ensure persistence
    try {
      saveDatabase();
      console.log('✅ Database saved after alert creation');
    } catch (saveErr) {
      console.error('❌ Error saving database:', saveErr);
      // This is critical - if we can't save, the data will be lost
      return res.status(500).json({ success: false, error: 'Alert created but failed to save to database' });
    }
    
    // Get created alert - use exec for more reliable results
    const allAlerts = db.exec(`
      SELECT a.*, v.name as vehicle_name, v.device_id 
      FROM alerts a 
      LEFT JOIN vehicles v ON a.vehicle_id = v.id 
      ORDER BY a.id DESC 
      LIMIT 1
    `);
    
    const alerts = sqlToObjects(allAlerts);
    if (alerts && alerts.length > 0) {
      return res.json({ success: true, data: alerts[0], message: 'Alert created successfully' });
    }
    
    // If retrieval fails but insert succeeded, still return success
    // The alert is in the database, just couldn't retrieve it immediately
    console.log('⚠️ Alert created but retrieval failed - alert should be in database');
    return res.json({ 
      success: true, 
      message: 'Alert created successfully',
      data: {
        vehicle_id: validVehicleId,
        title,
        description,
        type: type || 'info',
        severity: severity || 'medium',
        resolved: 0
      }
    });
  } catch (err) {
    // Clean up any remaining statements
    if (vehicleCheck) try { vehicleCheck.free(); } catch {}
    if (stmt) try { stmt.free(); } catch {}
    if (getStmt) try { getStmt.free(); } catch {}
    
    console.error('Error creating alert:', err);
    const errorMessage = err.message || 'Failed to create alert';
    res.status(500).json({ success: false, error: errorMessage });
  }
});

// Update alert
router.put('/:id', (req, res) => {
  try {
    const { resolved, title, description } = req.body;
    const db = getDatabase();
    
    const updates = [];
    const values = [];
    
    if (resolved !== undefined) {
      updates.push('resolved = ?');
      values.push(resolved ? 1 : 0);
    }
    if (title) {
      updates.push('title = ?');
      values.push(title);
    }
    if (description) {
      updates.push('description = ?');
      values.push(description);
    }
    
    if (updates.length === 0) {
      return res.status(400).json({ success: false, error: 'No fields to update' });
    }
    
    values.push(req.params.id);
    const stmt = db.prepare(`UPDATE alerts SET ${updates.join(', ')} WHERE id = ?`);
    stmt.run(values);
    stmt.free();
    
    // Save database
    try {
      saveDatabase();
    } catch (saveErr) {
      console.error('Error saving database after update:', saveErr);
      return res.status(500).json({ success: false, error: 'Failed to save changes to database' });
    }
    
    // Get updated alert
    const getStmt = db.prepare(`
      SELECT a.*, v.name as vehicle_name, v.device_id 
      FROM alerts a 
      LEFT JOIN vehicles v ON a.vehicle_id = v.id 
      WHERE a.id = ?
    `);
    getStmt.bind([req.params.id]);
    const alert = getStmt.getAsObject();
    getStmt.free();
    
    if (!alert || Object.keys(alert).length === 0) {
      return res.status(404).json({ success: false, error: 'Alert not found' });
    }
    
    res.json({ success: true, data: alert });
  } catch (err) {
    console.error('Error updating alert:', err);
    res.status(500).json({ success: false, error: 'Failed to update alert' });
  }
});

// Delete alert
router.delete('/:id', (req, res) => {
  try {
    const db = getDatabase();
    const stmt = db.prepare('DELETE FROM alerts WHERE id = ?');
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
      return res.status(404).json({ success: false, error: 'Alert not found' });
    }

    res.json({ success: true, message: 'Alert deleted successfully' });
  } catch (err) {
    console.error('Error deleting alert:', err);
    res.status(500).json({ success: false, error: 'Failed to delete alert' });
  }
});

export default router;
