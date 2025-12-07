import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, CircleMarker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { getVehicles, getAlerts } from '../services/api';
import Notification from '../components/Notification';
import L from 'leaflet';

// Fix for default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png'
});

// Create custom icons for different statuses
const createCustomIcon = (color) => {
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="
      width: 30px;
      height: 30px;
      background: ${color};
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    "></div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15]
  });
};

export default function MapView() {
  const [vehicles, setVehicles] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [center] = useState([24.8607, 67.0011]); // Karachi, Pakistan
  const [showAlerts, setShowAlerts] = useState(true);
  const [notification, setNotification] = useState(null);
  const [mapError, setMapError] = useState(false);

  useEffect(() => {
    loadData();
    // Refresh every 3 seconds for real-time updates
    const interval = setInterval(loadData, 3000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const [vehiclesData, alertsData] = await Promise.all([
        getVehicles(),
        getAlerts() // Get ALL alerts (resolved and unresolved)
      ]);
      setVehicles(Array.isArray(vehiclesData) ? vehiclesData : []);
      setAlerts(Array.isArray(alertsData) ? alertsData : []);
      setMapError(false);
    } catch (err) {
      console.error('Error loading data:', err);
      setVehicles([]);
      setAlerts([]);
      if (!loading) {
        setNotification({ 
          message: 'Failed to load map data. Please check your connection.', 
          type: 'error' 
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'ok':
      case 'active':
        return '#10b981'; // Green
      case 'idle':
        return '#f59e0b'; // Orange
      case 'warning':
        return '#ef4444'; // Red
      default:
        return '#64748b'; // Gray
    }
  };

  const getAlertColor = (severity, type) => {
    // Check severity first
    switch (severity?.toLowerCase()) {
      case 'high':
        return '#dc2626'; // Bright Red for High
      case 'medium':
        return '#f59e0b'; // Orange for Medium
      case 'low':
        return '#3b82f6'; // Blue for Low
      default:
        // Check type if severity is not set
        if (type?.toLowerCase() === 'warning') {
          return '#f97316'; // Bright Orange for Warning type
        }
        return '#64748b'; // Gray for unknown
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '32px', textAlign: 'center' }}>
        <div className="loading" style={{ margin: '0 auto' }}></div>
        <p style={{ marginTop: '16px', color: '#64748b' }}>Loading map...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '32px', maxWidth: '1600px', margin: '0 auto' }}>
      {notification && (
        <Notification
          message={notification.message}
          type={notification.type}
          onClose={() => setNotification(null)}
        />
      )}
      {/* Page Header */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{
          fontSize: '32px',
          fontWeight: 800,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          marginBottom: '8px'
        }}>
          Live Map View
        </h1>
        <p style={{ color: '#64748b', fontSize: '16px' }}>
          Real-time vehicle tracking and alert monitoring • Auto-refreshes every 3 seconds
        </p>
      </div>

      {/* Stats Bar */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '16px',
        marginBottom: '24px'
      }}>
        <div style={{
          background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
          padding: '16px',
          borderRadius: '12px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
          border: '1px solid rgba(226, 232, 240, 0.8)',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#667eea' }}>
            {vehicles.length}
          </div>
          <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>
            Vehicles
          </div>
        </div>
        <div style={{
          background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
          padding: '16px',
          borderRadius: '12px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
          border: '1px solid rgba(226, 232, 240, 0.8)',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#ef4444' }}>
            {alerts.length}
          </div>
          <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>
            All Alerts
          </div>
        </div>
        <div style={{
          background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
          padding: '16px',
          borderRadius: '12px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
          border: '1px solid rgba(226, 232, 240, 0.8)',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#10b981' }}>
            {vehicles.filter(v => v.status === 'ok').length}
          </div>
          <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>
            Active Vehicles
          </div>
        </div>
        <div style={{
          background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
          padding: '16px',
          borderRadius: '12px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
          border: '1px solid rgba(226, 232, 240, 0.8)',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#f59e0b' }}>
            {vehicles.filter(v => v.status === 'idle').length}
          </div>
          <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>
            Idle Vehicles
          </div>
        </div>
      </div>

      {/* Map Container */}
      <div style={{
        background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
        padding: '24px',
        borderRadius: '20px',
        boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
        border: '1px solid rgba(226, 232, 240, 0.8)',
        height: 'calc(100vh - 350px)',
        minHeight: '600px',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Map Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px',
          paddingBottom: '16px',
          borderBottom: '2px solid rgba(226, 232, 240, 0.8)'
        }}>
          <h3 style={{
            fontSize: '20px',
            fontWeight: 700,
            color: '#0f172a',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <span>🗺️</span>
            Vehicle & Alert Locations
          </h3>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <label style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '14px',
              color: '#64748b',
              cursor: 'pointer'
            }}>
              <input
                type="checkbox"
                checked={showAlerts}
                onChange={e => setShowAlerts(e.target.checked)}
                style={{ cursor: 'pointer' }}
              />
              Show Alerts
            </label>
            <div style={{
              padding: '8px 16px',
              background: 'rgba(102, 126, 234, 0.1)',
              borderRadius: '12px',
              fontSize: '14px',
              fontWeight: 600,
              color: '#667eea'
            }}>
              {vehicles.length} vehicles • {alerts.length} alerts
            </div>
          </div>
        </div>

        {/* Map */}
        <div style={{ flex: 1, borderRadius: '16px', overflow: 'hidden', border: '2px solid rgba(226, 232, 240, 0.8)', position: 'relative' }}>
          {vehicles.length === 0 && !loading ? (
            <div style={{
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#f8fafc',
              color: '#64748b',
              flexDirection: 'column',
              gap: '16px'
            }}>
              <div style={{ fontSize: '48px' }}>🗺️</div>
              <div style={{ fontSize: '18px', fontWeight: 600 }}>No vehicles to display</div>
              <div style={{ fontSize: '14px' }}>Add vehicles to see them on the map</div>
            </div>
          ) : (
            <MapContainer 
              center={center} 
              zoom={13} 
              style={{ height: '100%', width: '100%', borderRadius: '16px' }}
              scrollWheelZoom={true}
              key={`map-${vehicles.length}`}
            >
            <TileLayer 
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            {/* Vehicle Markers */}
            {vehicles.map(v => {
              const statusColor = getStatusColor(v.status);
              return (
                <Marker 
                  key={`vehicle-${v.id}`}
                  position={[v.lat || center[0], v.lon || center[1]]}
                  icon={createCustomIcon(statusColor)}
                >
                  <Popup>
                    <div style={{ padding: '12px', minWidth: '220px' }}>
                      <div style={{
                        fontWeight: 700,
                        fontSize: '16px',
                        color: '#0f172a',
                        marginBottom: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}>
                        <span>🚛</span>
                        {v.name || v.device_id}
                      </div>
                      <div style={{
                        fontSize: '13px',
                        color: '#64748b',
                        marginBottom: '6px',
                        display: 'flex',
                        justifyContent: 'space-between'
                      }}>
                        <span><strong>Speed:</strong></span>
                        <span style={{ fontWeight: 700, color: '#2563eb' }}>{v.speed || 0} km/h</span>
                      </div>
                      <div style={{
                        fontSize: '13px',
                        color: '#64748b',
                        marginBottom: '6px',
                        display: 'flex',
                        justifyContent: 'space-between'
                      }}>
                        <span><strong>Status:</strong></span>
                        <span style={{
                          fontWeight: 700,
                          color: statusColor,
                          textTransform: 'capitalize'
                        }}>
                          {v.status || 'unknown'}
                        </span>
                      </div>
                      <div style={{
                        fontSize: '12px',
                        color: '#94a3b8',
                        marginTop: '12px',
                        paddingTop: '12px',
                        borderTop: '1px solid #e2e8f0'
                      }}>
                        <div><strong>Device ID:</strong> {v.device_id}</div>
                        <div style={{ marginTop: '4px' }}>
                          <strong>Location:</strong> {v.lat?.toFixed(4)}, {v.lon?.toFixed(4)}
                        </div>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              );
            })}

            {/* Alert Markers (if enabled) - Show ALL alerts */}
            {showAlerts && alerts.map(alert => {
              // Find associated vehicle for location, or use default center
              const vehicle = alert.vehicle_id ? vehicles.find(v => v.id === alert.vehicle_id) : null;
              const alertLat = vehicle ? (vehicle.lat || center[0]) : center[0];
              const alertLon = vehicle ? (vehicle.lon || center[1]) : center[1];
              
              // Get alert color based on severity and type
              const alertColor = getAlertColor(alert.severity, alert.type);
              
              // Make high alerts bigger and more visible
              const radius = alert.severity?.toLowerCase() === 'high' ? 12 : 8;
              const weight = alert.severity?.toLowerCase() === 'high' ? 4 : 3;
              
              return (
                <CircleMarker
                  key={`alert-${alert.id}`}
                  center={[alertLat, alertLon]}
                  radius={radius}
                  pathOptions={{
                    color: alertColor,
                    fillColor: alertColor,
                    fillOpacity: alert.severity?.toLowerCase() === 'high' ? 0.8 : 0.6,
                    weight: weight
                  }}
                >
                  <Popup>
                    <div style={{ padding: '12px', minWidth: '220px' }}>
                      <div style={{
                        fontWeight: 700,
                        fontSize: '16px',
                        color: '#0f172a',
                        marginBottom: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}>
                        <span>🔔</span>
                        {alert.title}
                      </div>
                      <div style={{
                        fontSize: '13px',
                        color: '#64748b',
                        marginBottom: '8px',
                        lineHeight: '1.5'
                      }}>
                        {alert.description}
                      </div>
                      <div style={{
                        fontSize: '12px',
                        color: '#94a3b8',
                        marginTop: '12px',
                        paddingTop: '12px',
                        borderTop: '1px solid #e2e8f0',
                        display: 'flex',
                        justifyContent: 'space-between'
                      }}>
                        <span><strong>Severity:</strong></span>
                        <span style={{
                          fontWeight: 700,
                          color: alertColor,
                          textTransform: 'capitalize'
                        }}>
                          {alert.severity || 'medium'}
                        </span>
                      </div>
                      {alert.type && (
                        <div style={{
                          fontSize: '12px',
                          color: '#94a3b8',
                          marginTop: '4px',
                          display: 'flex',
                          justifyContent: 'space-between'
                        }}>
                          <span><strong>Type:</strong></span>
                          <span style={{ textTransform: 'capitalize' }}>
                            {alert.type}
                          </span>
                        </div>
                      )}
                      {alert.vehicle_name && (
                        <div style={{
                          fontSize: '12px',
                          color: '#94a3b8',
                          marginTop: '4px'
                        }}>
                          <strong>Vehicle:</strong> {alert.vehicle_name}
                        </div>
                      )}
                      {!alert.vehicle_name && (
                        <div style={{
                          fontSize: '12px',
                          color: '#94a3b8',
                          marginTop: '4px',
                          fontStyle: 'italic'
                        }}>
                          No specific vehicle assigned
                        </div>
                      )}
                      {alert.resolved && (
                        <div style={{
                          fontSize: '11px',
                          color: '#10b981',
                          marginTop: '8px',
                          padding: '4px 8px',
                          background: 'rgba(16, 185, 129, 0.1)',
                          borderRadius: '4px',
                          display: 'inline-block'
                        }}>
                          ✅ Resolved
                        </div>
                      )}
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}
          </MapContainer>
          )}
        </div>

        {/* Legend */}
        <div style={{
          marginTop: '16px',
          padding: '16px',
          background: 'rgba(102, 126, 234, 0.05)',
          borderRadius: '12px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '20px',
          fontSize: '12px',
          color: '#64748b'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{
              width: '20px',
              height: '20px',
              borderRadius: '50%',
              background: '#10b981',
              border: '2px solid white',
              boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
            }}></div>
            <span><strong>Active</strong> Vehicle</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{
              width: '20px',
              height: '20px',
              borderRadius: '50%',
              background: '#f59e0b',
              border: '2px solid white',
              boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
            }}></div>
            <span><strong>Idle</strong> Vehicle</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{
              width: '20px',
              height: '20px',
              borderRadius: '50%',
              background: '#ef4444',
              border: '2px solid white',
              boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
            }}></div>
            <span><strong>Warning</strong> Vehicle</span>
          </div>
          {showAlerts && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: '10px' }}>
                <div style={{
                  width: '16px',
                  height: '16px',
                  borderRadius: '50%',
                  background: '#dc2626',
                  border: '2px solid white',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                }}></div>
                <span><strong>High</strong> Alert</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{
                  width: '16px',
                  height: '16px',
                  borderRadius: '50%',
                  background: '#f59e0b',
                  border: '2px solid white',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                }}></div>
                <span><strong>Medium</strong> Alert</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{
                  width: '16px',
                  height: '16px',
                  borderRadius: '50%',
                  background: '#3b82f6',
                  border: '2px solid white',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                }}></div>
                <span><strong>Low</strong> Alert</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{
                  width: '16px',
                  height: '16px',
                  borderRadius: '50%',
                  background: '#f97316',
                  border: '2px solid white',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                }}></div>
                <span><strong>Warning</strong> Type</span>
              </div>
            </>
          )}
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>🔄</span>
            <span>Auto-refreshes every 3 seconds</span>
          </div>
        </div>
      </div>
    </div>
  );
}
