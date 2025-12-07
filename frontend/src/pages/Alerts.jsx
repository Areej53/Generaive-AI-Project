import React, { useState, useEffect } from 'react';
import AlertCard from '../components/AlertCard';
import { getAlerts, getVehicles, createAlert, updateAlert, deleteAlert } from '../services/api';
import Notification from '../components/Notification';

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingAlert, setEditingAlert] = useState(null);
  const [notification, setNotification] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    vehicle_id: '',
    title: '',
    description: '',
    type: 'info',
    severity: 'medium'
  });

  useEffect(() => {
    loadData();
  }, [filter]);

  // Load vehicles separately when form opens
  useEffect(() => {
    if (showForm && vehicles.length === 0) {
      loadVehicles();
    }
  }, [showForm]);

  const loadData = async () => {
    try {
      setLoading(true);
      let alertsData;
      if (filter === 'all') {
        alertsData = await getAlerts();
      } else if (filter === 'resolved') {
        alertsData = await getAlerts(true);
      } else if (filter === 'active') {
        alertsData = await getAlerts(false);
      } else {
        alertsData = await getAlerts();
      }
      setAlerts(Array.isArray(alertsData) ? alertsData : []);
      // Always load vehicles
      await loadVehicles();
    } catch (err) {
      console.error('Error loading data:', err);
      setAlerts([]); // Set empty array on error
      // Only show error notification for actual network/server errors, not empty results
      const errorMsg = err.message || '';
      if (errorMsg.includes('HTTP error') || errorMsg.includes('Failed to fetch') || errorMsg.includes('network')) {
        setNotification({ message: 'Failed to load alerts. Please check your connection.', type: 'error' });
      }
      // Don't show error for empty arrays or invalid responses - those are handled gracefully
    } finally {
      setLoading(false);
    }
  };

  const loadVehicles = async () => {
    try {
      const vehiclesData = await getVehicles();
      setVehicles(Array.isArray(vehiclesData) ? vehiclesData : []);
    } catch (err) {
      console.error('Error loading vehicles:', err);
      setVehicles([]); // Set empty array on error
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingAlert) {
        await updateAlert(editingAlert.id, formData);
        setNotification({ message: 'Alert updated successfully!', type: 'success' });
      } else {
        // Convert vehicle_id to number if it's a string, or null if empty
        const vehicleId = formData.vehicle_id 
          ? (typeof formData.vehicle_id === 'string' ? parseInt(formData.vehicle_id, 10) : formData.vehicle_id)
          : null;
        
        const result = await createAlert({
          ...formData,
          vehicle_id: vehicleId || null
        });
        // Use message from server if available, otherwise use default
        const message = result?.message || 'Alert created successfully!';
        setNotification({ message, type: 'success' });
      }
      setShowForm(false);
      setEditingAlert(null);
      setFormData({ vehicle_id: '', title: '', description: '', type: 'info', severity: 'medium' });
      loadData();
    } catch (err) {
      console.error('Error:', err);
      const errorMsg = err.message || (editingAlert ? 'Failed to update alert' : 'Failed to create alert');
      setNotification({ 
        message: errorMsg, 
        type: 'error' 
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (alert) => {
    setEditingAlert(alert);
    setFormData({
      vehicle_id: alert.vehicle_id || '',
      title: alert.title,
      description: alert.description,
      type: alert.type || 'info',
      severity: alert.severity || 'medium'
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this alert?')) return;
    try {
      await deleteAlert(id);
      setNotification({ message: 'Alert deleted successfully!', type: 'success' });
      loadData();
    } catch (err) {
      console.error('Error:', err);
      setNotification({ message: err.message || 'Failed to delete alert', type: 'error' });
    }
  };

  const handleResolve = async (alertId) => {
    try {
      await updateAlert(alertId, { resolved: true });
      setNotification({ message: 'Alert resolved successfully!', type: 'success' });
      loadData();
    } catch (err) {
      console.error('Error:', err);
      setNotification({ message: err.message || 'Failed to resolve alert', type: 'error' });
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '32px', textAlign: 'center' }}>
        <div className="loading" style={{ margin: '0 auto' }}></div>
        <p style={{ marginTop: '16px', color: '#64748b' }}>Loading alerts...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '32px', maxWidth: '1200px', margin: '0 auto' }}>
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
            Alerts
          </h1>
          <p style={{ color: '#64748b', fontSize: '16px' }}>
            Monitor and respond to fleet alerts in real-time
          </p>
        </div>
        <button
          onClick={async () => {
            setEditingAlert(null);
            setFormData({ vehicle_id: '', title: '', description: '', type: 'info', severity: 'medium' });
            // Make sure vehicles are loaded before showing form
            if (vehicles.length === 0) {
              await loadVehicles();
            }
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
          Create Alert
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
              {editingAlert ? 'Edit Alert' : 'Create New Alert'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', fontSize: '14px' }}>
                  Vehicle (Optional) {vehicles.length > 0 && `(${vehicles.length} available)`}
                </label>
                <select
                  value={formData.vehicle_id}
                  onChange={e => setFormData({ ...formData, vehicle_id: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '10px',
                    border: '2px solid #e2e8f0',
                    fontSize: '14px',
                    backgroundColor: '#fff',
                    cursor: 'pointer'
                  }}
                  disabled={vehicles.length === 0}
                >
                  <option value="">
                    {vehicles.length === 0 ? 'No vehicles available - Add vehicles first' : 'No specific vehicle'}
                  </option>
                  {vehicles.map(v => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.device_id}) - {v.status === 'ok' ? 'Active' : v.status === 'idle' ? 'Idle' : v.status} - {v.speed} km/h
                    </option>
                  ))}
                </select>
                {vehicles.length === 0 && (
                  <div style={{
                    marginTop: '8px',
                    padding: '8px',
                    background: 'rgba(245, 158, 11, 0.1)',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#f59e0b'
                  }}>
                    ⚠️ No vehicles found. Go to Vehicles page to add vehicles first.
                  </div>
                )}
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', fontSize: '14px' }}>
                  Alert Title *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  required
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '10px',
                    border: '2px solid #e2e8f0',
                    fontSize: '14px'
                  }}
                  placeholder="Overspeed Alert: Bus 12"
                />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', fontSize: '14px' }}>
                  Description *
                </label>
                <textarea
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  required
                  rows={4}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '10px',
                    border: '2px solid #e2e8f0',
                    fontSize: '14px',
                    resize: 'vertical'
                  }}
                  placeholder="Vehicle exceeded 100 km/h for more than 2 minutes..."
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', fontSize: '14px' }}>
                    Type
                  </label>
                  <select
                    value={formData.type}
                    onChange={e => setFormData({ ...formData, type: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '12px',
                      borderRadius: '10px',
                      border: '2px solid #e2e8f0',
                      fontSize: '14px'
                    }}
                  >
                    <option value="info">Info</option>
                    <option value="speed">Speed</option>
                    <option value="idle">Idle</option>
                    <option value="fuel">Fuel</option>
                    <option value="route">Route</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', fontSize: '14px' }}>
                    Severity
                  </label>
                  <select
                    value={formData.severity}
                    onChange={e => setFormData({ ...formData, severity: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '12px',
                      borderRadius: '10px',
                      border: '2px solid #e2e8f0',
                      fontSize: '14px'
                    }}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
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
                  {submitting ? '⏳ Processing...' : (editingAlert ? 'Update Alert' : 'Create Alert')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingAlert(null);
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
          { value: 'all', label: 'All Alerts', icon: '🔔' },
          { value: 'active', label: 'Active Alerts', icon: '⚡' },
          { value: 'resolved', label: 'Resolved', icon: '✅' }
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
            <span>{f.icon}</span>
            <span>{f.label}</span>
          </button>
        ))}
      </div>

      {/* Alerts List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {alerts.length > 0 ? (
          alerts.map(alert => (
            <div key={alert.id} style={{ position: 'relative' }}>
              <AlertCard a={{
                title: alert.title,
                desc: alert.description,
                ts: new Date(alert.created_at).getTime()
              }} />
              <div style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
                display: 'flex',
                gap: '8px',
                flexDirection: 'column'
              }}>
                {!alert.resolved && (
                  <button
                    onClick={() => handleResolve(alert.id)}
                    style={{
                      padding: '8px 12px',
                      background: 'rgba(16, 185, 129, 0.1)',
                      color: '#10b981',
                      border: '1px solid rgba(16, 185, 129, 0.3)',
                      borderRadius: '8px',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    ✅ Resolve
                  </button>
                )}
                <button
                  onClick={() => handleEdit(alert)}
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
                  onClick={() => handleDelete(alert.id)}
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
              </div>
            </div>
          ))
        ) : (
          <div style={{
            padding: '60px',
            textAlign: 'center',
            background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
            borderRadius: '16px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
            border: '1px solid rgba(226, 232, 240, 0.8)'
          }}>
            <div style={{ fontSize: '64px', marginBottom: '16px' }}>✅</div>
            <div style={{ fontSize: '18px', fontWeight: 600, color: '#64748b', marginBottom: '8px' }}>
              No alerts found
            </div>
            <div style={{ fontSize: '14px', color: '#94a3b8', marginBottom: '20px' }}>
              Click "Create Alert" button to add your first alert
            </div>
            <button
              onClick={async () => {
                setEditingAlert(null);
                setFormData({ vehicle_id: '', title: '', description: '', type: 'info', severity: 'medium' });
                // Make sure vehicles are loaded before showing form
                if (vehicles.length === 0) {
                  await loadVehicles();
                }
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
              ➕ Create Your First Alert
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
