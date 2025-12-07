import React from 'react';
import { NavLink } from 'react-router-dom';

export default function Sidebar() {
  const linkStyle = ({ isActive }) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '14px 18px',
    borderRadius: '12px',
    marginBottom: '8px',
    color: isActive ? '#fff' : '#cbd5e1',
    background: isActive 
      ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' 
      : 'transparent',
    textDecoration: 'none',
    fontWeight: isActive ? 600 : 500,
    transition: 'all 0.3s ease',
    fontSize: '14px',
    boxShadow: isActive ? '0 4px 12px rgba(102, 126, 234, 0.4)' : 'none',
    transform: isActive ? 'translateX(4px)' : 'translateX(0)'
  });

  const menuItems = [
    { path: '/', label: 'Dashboard', icon: '📊' },
    { path: '/map', label: 'Live Map', icon: '🗺️' },
    { path: '/vehicles', label: 'Vehicles', icon: '🚛' },
    { path: '/alerts', label: 'Alerts', icon: '🔔' },
    { path: '/about', label: 'About', icon: 'ℹ️' }
  ];

  return (
    <aside style={{
      width: '260px',
      minHeight: '100vh',
      background: 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)',
      padding: '24px 16px',
      color: '#fff',
      position: 'sticky',
      top: 0,
      height: '100vh',
      overflowY: 'auto',
      borderRight: '1px solid rgba(255,255,255,0.1)',
      boxShadow: '4px 0 20px rgba(0,0,0,0.1)'
    }}>
      {/* Logo Section */}
      <div style={{
        marginBottom: '32px',
        paddingBottom: '24px',
        borderBottom: '1px solid rgba(255,255,255,0.1)'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '8px'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '20px'
          }}>
            🚛
          </div>
          <div>
            <div style={{
              fontWeight: 800,
              fontSize: '18px',
              color: '#fff',
              letterSpacing: '-0.5px'
            }}>
              TranspoVision
            </div>
            <div style={{
              fontSize: '10px',
              color: 'rgba(255,255,255,0.6)',
              fontWeight: 500
            }}>
              Monitoring System
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav>
        {menuItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            style={linkStyle}
          >
            <span style={{ fontSize: '18px' }}>{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div style={{
        position: 'absolute',
        bottom: '24px',
        left: '16px',
        right: '16px',
        padding: '16px',
        background: 'rgba(255,255,255,0.05)',
        borderRadius: '12px',
        border: '1px solid rgba(255,255,255,0.1)',
        textAlign: 'center'
      }}>
        <div style={{
          fontSize: '11px',
          color: 'rgba(255,255,255,0.6)',
          fontWeight: 500,
          lineHeight: '1.6'
        }}>
          <div>Built with React</div>
          <div style={{ marginTop: '4px' }}>SQLite Database</div>
        </div>
      </div>
    </aside>
  );
}
