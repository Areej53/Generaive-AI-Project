import React, { useEffect, useState } from 'react';
import VehicleCard from '../components/VehicleCard';
import { getVehicles, getAlerts } from '../services/api';

export default function Dashboard() {
  const [vehicles, setVehicles] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
    // Auto-refresh every 5 seconds
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const [vehiclesData, alertsData] = await Promise.all([
        getVehicles(),
        getAlerts(false) // Get unresolved alerts only
      ]);
      setVehicles(Array.isArray(vehiclesData) ? vehiclesData : []);
      setAlerts(Array.isArray(alertsData) ? alertsData : []);
    } catch (err) {
      console.error('Error loading data:', err);
      // Set empty arrays on error to prevent crashes
      setVehicles([]);
      setAlerts([]);
    } finally {
      setLoading(false);
    }
  };

  const stats = {
    total: vehicles.length,
    active: vehicles.filter(v => v.status === 'ok').length,
    idle: vehicles.filter(v => v.status === 'idle').length,
    avgSpeed: vehicles.length > 0 
      ? Math.round(vehicles.reduce((sum, v) => sum + (v.speed || 0), 0) / vehicles.length)
      : 0
  };

  if (loading) {
    return (
      <div style={{ padding: '32px', textAlign: 'center' }}>
        <div className="loading" style={{ margin: '0 auto' }}></div>
        <p style={{ marginTop: '16px', color: '#64748b' }}>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '32px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Page Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{
          fontSize: '32px',
          fontWeight: 800,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          marginBottom: '8px'
        }}>
          Dashboard
        </h1>
        <p style={{ color: '#64748b', fontSize: '16px' }}>
          Real-time monitoring of your transportation fleet • Auto-refreshes every 5 seconds
        </p>
      </div>

      {/* Stats Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px',
        marginBottom: '32px'
      }}>
        {[
          { label: 'Total Vehicles', value: stats.total, icon: '🚛', color: '#667eea' },
          { label: 'Active', value: stats.active, icon: '✅', color: '#10b981' },
          { label: 'Idle', value: stats.idle, icon: '⏸️', color: '#f59e0b' },
          { label: 'Avg Speed', value: `${stats.avgSpeed} km/h`, icon: '⚡', color: '#06b6d4' }
        ].map((stat, i) => (
          <div key={i} style={{
            background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
            padding: '24px',
            borderRadius: '16px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
            border: '1px solid rgba(226, 232, 240, 0.8)',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={e => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.12)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';
          }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 600, marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {stat.label}
                </div>
                <div style={{ fontSize: '28px', fontWeight: 800, color: stat.color }}>
                  {stat.value}
                </div>
              </div>
              <div style={{ fontSize: '36px' }}>{stat.icon}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 400px',
        gap: '24px'
      }}>
        {/* Main Content */}
        <section>
          {/* Fleet Snapshot */}
          <div style={{
            background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
            padding: '24px',
            borderRadius: '16px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
            border: '1px solid rgba(226, 232, 240, 0.8)',
            marginBottom: '24px'
          }}>
            <h3 style={{
              fontSize: '20px',
              fontWeight: 700,
              marginBottom: '20px',
              color: '#0f172a',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <span>📊</span>
              Fleet Snapshot
            </h3>
            {vehicles.length === 0 ? (
              <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
                <div style={{ fontSize: '48px', marginBottom: '12px' }}>🚛</div>
                <div>No vehicles yet. Go to Vehicles page to add some!</div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {vehicles.slice(0, 5).map(v => (
                  <VehicleCard key={v.id} v={{
                    deviceId: v.device_id,
                    name: v.name,
                    lat: v.lat,
                    lon: v.lon,
                    speed: v.speed,
                    status: v.status
                  }} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Recent Alerts Sidebar */}
        <aside>
          <div style={{
            background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
            padding: '24px',
            borderRadius: '16px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
            border: '1px solid rgba(226, 232, 240, 0.8)',
            position: 'sticky',
            top: '100px'
          }}>
            <h3 style={{
              fontSize: '20px',
              fontWeight: 700,
              marginBottom: '20px',
              color: '#0f172a',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <span>🔔</span>
              Recent Alerts
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '500px', overflowY: 'auto' }}>
              {alerts.length === 0 ? (
                <div style={{ padding: '20px', textAlign: 'center', color: '#94a3b8' }}>
                  <div style={{ fontSize: '32px', marginBottom: '8px' }}>✅</div>
                  <div>No active alerts</div>
                </div>
              ) : (
                alerts.slice(0, 5).map(alert => (
                  <div key={alert.id} style={{
                    padding: '12px',
                    background: 'rgba(239, 68, 68, 0.05)',
                    borderRadius: '12px',
                    border: '1px solid rgba(239, 68, 68, 0.2)',
                    borderLeft: '4px solid #ef4444'
                  }}>
                    <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a', marginBottom: '4px' }}>
                      {alert.title}
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      {alert.description}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
