import React from 'react';

export default function VehicleCard({ v }) {
  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'ok':
      case 'active':
      case 'running':
        return { bg: 'rgba(16, 185, 129, 0.1)', color: '#10b981', text: 'Active' };
      case 'idle':
      case 'stopped':
        return { bg: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b', text: 'Idle' };
      case 'warning':
      case 'alert':
        return { bg: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', text: 'Alert' };
      default:
        return { bg: 'rgba(100, 116, 139, 0.1)', color: '#64748b', text: status || 'Unknown' };
    }
  };

  const status = getStatusColor(v.status);

  return (
    <div style={{
      background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
      padding: '20px',
      borderRadius: '16px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
      marginBottom: '16px',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      cursor: 'pointer',
      border: '1px solid rgba(226, 232, 240, 0.8)',
      position: 'relative',
      overflow: 'hidden'
    }}
    onMouseEnter={e => {
      e.currentTarget.style.transform = 'translateY(-6px)';
      e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.12)';
    }}
    onMouseLeave={e => {
      e.currentTarget.style.transform = 'translateY(0)';
      e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';
    }}
    >
      {/* Decorative gradient line */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '4px',
        background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)'
      }} />

      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: '16px'
      }}>
        {/* Left Section - Vehicle Info */}
        <div style={{ flex: 1 }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '12px'
          }}>
            <div style={{
              width: '48px',
              height: '48px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '24px',
              boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)'
            }}>
              🚛
            </div>
            <div>
              <div style={{
                fontWeight: 700,
                fontSize: '18px',
                color: '#0f172a',
                marginBottom: '4px'
              }}>
                {v.name || v.deviceId}
              </div>
              <div style={{
                fontSize: '12px',
                color: '#64748b',
                fontWeight: 500
              }}>
                ID: {v.deviceId}
              </div>
            </div>
          </div>

          {/* Location Info */}
          {(v.lat && v.lon) && (
            <div style={{
              fontSize: '12px',
              color: '#94a3b8',
              marginTop: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <span>📍</span>
              <span>{v.lat.toFixed(4)}, {v.lon.toFixed(4)}</span>
            </div>
          )}
        </div>

        {/* Right Section - Speed & Status */}
        <div style={{
          textAlign: 'right',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}>
          {/* Speed */}
          <div>
            <div style={{
              fontWeight: 800,
              fontSize: '28px',
              background: 'linear-gradient(135deg, #2563eb 0%, #06b6d4 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              lineHeight: 1
            }}>
              {v.speed ?? 0}
            </div>
            <div style={{
              fontSize: '11px',
              color: '#94a3b8',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              marginTop: '4px'
            }}>
              km/h
            </div>
          </div>

          {/* Status Badge */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: '6px 12px',
            borderRadius: '20px',
            background: status.bg,
            color: status.color,
            fontSize: '11px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            gap: '6px'
          }}>
            <span style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: status.color,
              display: 'inline-block'
            }} />
            {status.text}
          </div>
        </div>
      </div>
    </div>
  );
}
