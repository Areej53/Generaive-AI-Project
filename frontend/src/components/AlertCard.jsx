import React from 'react';

export default function AlertCard({ a }) {
  const getAlertType = (title) => {
    if (title?.toLowerCase().includes('overspeed') || title?.toLowerCase().includes('speed')) {
      return { 
        icon: '⚡', 
        color: '#ef4444', 
        bg: 'rgba(239, 68, 68, 0.1)',
        label: 'Speed Alert'
      };
    }
    if (title?.toLowerCase().includes('idle') || title?.toLowerCase().includes('stationary')) {
      return { 
        icon: '⏸️', 
        color: '#f59e0b', 
        bg: 'rgba(245, 158, 11, 0.1)',
        label: 'Idle Alert'
      };
    }
    return { 
      icon: '🔔', 
      color: '#3b82f6', 
      bg: 'rgba(59, 130, 246, 0.1)',
      label: 'Alert'
    };
  };

  const alertType = getAlertType(a.title);
  const timeAgo = a.ts ? Math.floor((Date.now() - a.ts) / 60000) : 0;

  return (
    <div style={{
      background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
      padding: '20px',
      borderRadius: '16px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
      marginBottom: '16px',
      transition: 'all 0.3s ease',
      border: `2px solid ${alertType.bg}`,
      borderLeft: `4px solid ${alertType.color}`,
      position: 'relative',
      overflow: 'hidden'
    }}
    onMouseEnter={e => {
      e.currentTarget.style.transform = 'translateX(4px)';
      e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.12)';
    }}
    onMouseLeave={e => {
      e.currentTarget.style.transform = 'translateX(0)';
      e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';
    }}
    >
      <div style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '16px'
      }}>
        {/* Icon */}
        <div style={{
          width: '48px',
          height: '48px',
          background: alertType.bg,
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '24px',
          flexShrink: 0
        }}>
          {alertType.icon}
        </div>

        {/* Content */}
        <div style={{ flex: 1 }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: '8px'
          }}>
            <div>
              <div style={{
                fontWeight: 700,
                fontSize: '16px',
                color: '#0f172a',
                marginBottom: '4px'
              }}>
                {a.title}
              </div>
              <div style={{
                fontSize: '13px',
                color: '#64748b',
                lineHeight: '1.5'
              }}>
                {a.desc}
              </div>
            </div>
            <div style={{
              padding: '4px 10px',
              background: alertType.bg,
              color: alertType.color,
              borderRadius: '12px',
              fontSize: '10px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              whiteSpace: 'nowrap'
            }}>
              {alertType.label}
            </div>
          </div>

          {/* Timestamp */}
          {a.ts && (
            <div style={{
              fontSize: '11px',
              color: '#94a3b8',
              marginTop: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <span>🕐</span>
              <span>
                {timeAgo < 1 ? 'Just now' : 
                 timeAgo < 60 ? `${timeAgo} min ago` :
                 `${Math.floor(timeAgo / 60)} hour${Math.floor(timeAgo / 60) > 1 ? 's' : ''} ago`}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
