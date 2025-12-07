import React, { useState, useEffect } from 'react';
import VehicleCard from '../components/VehicleCard';
import { getVehicles, createVehicle, updateVehicle, deleteVehicle } from '../services/api';
import Notification from '../components/Notification';

export default function Vehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [notification, setNotification] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    device_id: '',
    name: '',
    lat: 24.8607,
    lon: 67.0011,
    speed: 0,
    status: 'idle'
  });

  useEffect(() => {
    loadVehicles();
  }, []);

  const loadVehicles = async () => {
    try {
      setLoading(true);
      const data = await getVehicles();
      setVehicles(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error loading vehicles:', err);
      setVehicles([]); // Set empty array on error - no alert shown
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingVehicle) {
        await updateVehicle(editingVehicle.id, formData);
        setNotification({ message: 'Vehicle updated successfully!', type: 'success' });
      } else {
        const result = await createVehicle(formData);
        // Use message from server if available, otherwise use default
        const message = result?.message || 'Vehicle created successfully!';
        setNotification({ message, type: 'success' });
      }
      setShowForm(false);
      setEditingVehicle(null);
      setFormData({ device_id: '', name: '', lat: 24.8607, lon: 67.0011, speed: 0, status: 'idle' });
      loadVehicles();
    } catch (err) {
      console.error('Error:', err);
      setNotification({ 
        message: err.message || (editingVehicle ? 'Failed to update vehicle' : 'Failed to create vehicle'), 
        type: 'error' 
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (vehicle) => {
    setEditingVehicle(vehicle);
    setFormData({
      device_id: vehicle.device_id,
      name: vehicle.name,
      lat: vehicle.lat,
      lon: vehicle.lon,
      speed: vehicle.speed,
      status: vehicle.status
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this vehicle?')) return;
    try {
      await deleteVehicle(id);
      setNotification({ message: 'Vehicle deleted successfully!', type: 'success' });
      loadVehicles();
    } catch (err) {
      console.error('Error:', err);
      setNotification({ message: err.message || 'Failed to delete vehicle', type: 'error' });
    }
  };

  const handleStatusChange = async (vehicle, newStatus) => {
    try {
      await updateVehicle(vehicle.id, { status: newStatus });
      setNotification({ message: 'Vehicle status updated!', type: 'success' });
      loadVehicles();
    } catch (err) {
      console.error('Error:', err);
      setNotification({ message: err.message || 'Failed to update status', type: 'error' });
    }
  };

  const filteredVehicles = filter === 'all' 
    ? vehicles 
    : vehicles.filter(v => v.status === filter);

  if (loading) {
    return (
      <div style={{ padding: '32px', textAlign: 'center' }}>
        <div className="loading" style={{ margin: '0 auto' }}></div>
        <p style={{ marginTop: '16px', color: '#64748b' }}>Loading vehicles...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '32px', maxWidth: '1400px', margin: '0 auto' }}>
      {notification && (
        <Notification
          message={notification.message}
          type={notification.type}
          onClose={() => setNotification(null)}
        />
      )}
      {/* Page Header */}
      <div style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{
            fontSize: '32px',
            fontWeight: 800,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            marginBottom: '8px'
          }}>
            Vehicles
          </h1>
          <p style={{ color: '#64748b', fontSize: '16px' }}>
            Manage and monitor your entire fleet
          </p>
        </div>
        <button
          onClick={() => {
            setEditingVehicle(null);
            setFormData({ device_id: '', name: '', lat: 24.8607, lon: 67.0011, speed: 0, status: 'idle' });
            setShowForm(true);
          }}
          style={{
            padding: '12px 24px',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: '#fff',
            border: 'none',
            borderRadius: '12px',
            fontWeight: 600,
            fontSize: '14px',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <span>➕</span>
          Add Vehicle
        </button>
      </div>

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}
        onClick={() => setShowForm(false)}
        >
          <div style={{
            background: '#fff',
            borderRadius: '20px',
            padding: '32px',
            maxWidth: '500px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
          }}
          onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{
              fontSize: '24px',
              fontWeight: 700,
              marginBottom: '24px',
              color: '#0f172a'
            }}>
              {editingVehicle ? 'Edit Vehicle' : 'Add New Vehicle'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', fontSize: '14px' }}>
                  Device ID *
                </label>
                <input
                  type="text"
                  value={formData.device_id}
                  onChange={e => setFormData({ ...formData, device_id: e.target.value })}
                  required
                  disabled={!!editingVehicle}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '10px',
                    border: '2px solid #e2e8f0',
                    fontSize: '14px'
                  }}
                  placeholder="veh-001"
                />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', fontSize: '14px' }}>
                  Vehicle Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  required
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '10px',
                    border: '2px solid #e2e8f0',
                    fontSize: '14px'
                  }}
                  placeholder="Bus 12"
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', fontSize: '14px' }}>
                    Latitude
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    value={formData.lat}
                    onChange={e => setFormData({ ...formData, lat: parseFloat(e.target.value) })}
                    style={{
                      width: '100%',
                      padding: '12px',
                      borderRadius: '10px',
                      border: '2px solid #e2e8f0',
                      fontSize: '14px'
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', fontSize: '14px' }}>
                    Longitude
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    value={formData.lon}
                    onChange={e => setFormData({ ...formData, lon: parseFloat(e.target.value) })}
                    style={{
                      width: '100%',
                      padding: '12px',
                      borderRadius: '10px',
                      border: '2px solid #e2e8f0',
                      fontSize: '14px'
                    }}
                  />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', fontSize: '14px' }}>
                    Speed (km/h)
                  </label>
                  <input
                    type="number"
                    value={formData.speed}
                    onChange={e => setFormData({ ...formData, speed: parseInt(e.target.value) || 0 })}
                    style={{
                      width: '100%',
                      padding: '12px',
                      borderRadius: '10px',
                      border: '2px solid #e2e8f0',
                      fontSize: '14px'
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', fontSize: '14px' }}>
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={e => setFormData({ ...formData, status: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '12px',
                      borderRadius: '10px',
                      border: '2px solid #e2e8f0',
                      fontSize: '14px'
                    }}
                  >
                    <option value="idle">Idle</option>
                    <option value="ok">Active</option>
                    <option value="warning">Warning</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    flex: 1,
                    padding: '12px',
                    background: submitting 
                      ? '#94a3b8' 
                      : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '10px',
                    fontWeight: 600,
                    fontSize: '14px',
                    cursor: submitting ? 'not-allowed' : 'pointer',
                    opacity: submitting ? 0.7 : 1
                  }}
                >
                  {submitting ? '⏳ Processing...' : (editingVehicle ? 'Update Vehicle' : 'Create Vehicle')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingVehicle(null);
                  }}
                  style={{
                    padding: '12px 24px',
                    background: '#f1f5f9',
                    color: '#64748b',
                    border: 'none',
                    borderRadius: '10px',
                    fontWeight: 600,
                    fontSize: '14px',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Filter Buttons */}
      <div style={{
        display: 'flex',
        gap: '12px',
        marginBottom: '24px',
        flexWrap: 'wrap'
      }}>
        {[
          { value: 'all', label: 'All Vehicles', count: vehicles.length },
          { value: 'ok', label: 'Active', count: vehicles.filter(v => v.status === 'ok').length },
          { value: 'idle', label: 'Idle', count: vehicles.filter(v => v.status === 'idle').length }
        ].map(f => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            style={{
              padding: '10px 20px',
              background: filter === f.value
                ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                : '#ffffff',
              color: filter === f.value ? '#fff' : '#64748b',
              border: filter === f.value ? 'none' : '2px solid #e2e8f0',
              borderRadius: '12px',
              fontWeight: 600,
              fontSize: '14px',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              boxShadow: filter === f.value ? '0 4px 12px rgba(102, 126, 234, 0.3)' : 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <span>{f.label}</span>
            <span style={{
              padding: '2px 8px',
              background: filter === f.value ? 'rgba(255,255,255,0.2)' : 'rgba(102, 126, 234, 0.1)',
              borderRadius: '12px',
              fontSize: '12px',
              fontWeight: 700
            }}>
              {f.count}
            </span>
          </button>
        ))}
      </div>

      {/* Vehicles Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))',
        gap: '20px'
      }}>
        {filteredVehicles.length > 0 ? (
          filteredVehicles.map(v => (
            <div key={v.id} style={{ position: 'relative' }}>
              <VehicleCard v={{
                deviceId: v.device_id,
                name: v.name,
                lat: v.lat,
                lon: v.lon,
                speed: v.speed,
                status: v.status
              }} />
              <div style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
                display: 'flex',
                gap: '8px',
                flexDirection: 'column'
              }}>
                <button
                  onClick={() => handleEdit(v)}
                  style={{
                    padding: '8px 12px',
                    background: 'rgba(59, 130, 246, 0.1)',
                    color: '#3b82f6',
                    border: '1px solid rgba(59, 130, 246, 0.3)',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  ✏️ Edit
                </button>
                <button
                  onClick={() => handleDelete(v.id)}
                  style={{
                    padding: '8px 12px',
                    background: 'rgba(239, 68, 68, 0.1)',
                    color: '#ef4444',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  🗑️ Delete
                </button>
                <select
                  value={v.status}
                  onChange={e => handleStatusChange(v, e.target.value)}
                  style={{
                    padding: '8px 12px',
                    background: '#fff',
                    border: '2px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  <option value="idle">Idle</option>
                  <option value="ok">Active</option>
                  <option value="warning">Warning</option>
                </select>
              </div>
            </div>
          ))
        ) : (
          <div style={{
            gridColumn: '1 / -1',
            padding: '60px',
            textAlign: 'center',
            background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
            borderRadius: '16px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
          }}>
            <div style={{ fontSize: '64px', marginBottom: '16px' }}>🚛</div>
            <div style={{ fontSize: '18px', fontWeight: 600, color: '#64748b', marginBottom: '8px' }}>
              No vehicles found
            </div>
            <div style={{ fontSize: '14px', color: '#94a3b8', marginBottom: '20px' }}>
              Click "Add Vehicle" button to create your first vehicle
            </div>
            <button
              onClick={() => {
                setEditingVehicle(null);
                setFormData({ device_id: '', name: '', lat: 24.8607, lon: 67.0011, speed: 0, status: 'idle' });
                setShowForm(true);
              }}
              style={{
                padding: '12px 24px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: '#fff',
                border: 'none',
                borderRadius: '12px',
                fontWeight: 600,
                fontSize: '14px',
                cursor: 'pointer'
              }}
            >
              ➕ Add Your First Vehicle
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
