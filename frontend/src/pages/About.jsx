import React from 'react';

export default function About() {
  return (
    <div style={{ padding: '32px', maxWidth: '1000px', margin: '0 auto' }}>
      {/* Hero Section */}
      <div style={{
        textAlign: 'center',
        marginBottom: '60px',
        padding: '60px 40px',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: '24px',
        color: '#fff',
        boxShadow: '0 20px 60px rgba(102, 126, 234, 0.4)'
      }}>
        <div style={{
          fontSize: '80px',
          marginBottom: '24px'
        }}>
          🚛
        </div>
        <h1 style={{
          fontSize: '48px',
          fontWeight: 800,
          marginBottom: '16px',
          color: '#fff'
        }}>
          TranspoVision
        </h1>
        <p style={{
          fontSize: '20px',
          color: 'rgba(255,255,255,0.9)',
          maxWidth: '600px',
          margin: '0 auto',
          lineHeight: '1.6'
        }}>
          Modern Transportation Monitoring System for Real-Time Fleet Management
        </p>
      </div>

      {/* Features Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '24px',
        marginBottom: '60px'
      }}>
        {[
          {
            icon: '📊',
            title: 'Real-time Monitoring',
            desc: 'Track your fleet in real-time with live updates and telemetry data'
          },
          {
            icon: '🗺️',
            title: 'Live Map Tracking',
            desc: 'Visualize vehicle locations on an interactive map with real-time markers'
          },
          {
            icon: '🔔',
            title: 'Smart Alerts',
            desc: 'Get notified about overspeed, idle vehicles, and route deviations'
          },
          {
            icon: '💾',
            title: 'SQLite Database',
            desc: 'Lightweight, file-based database with no server setup required'
          },
          {
            icon: '🔄',
            title: 'Real-Time Updates',
            desc: 'Auto-refreshing data and live tracking capabilities'
          },
          {
            icon: '⚡',
            title: 'Fast & Modern',
            desc: 'Built with React and modern web technologies for optimal performance'
          }
        ].map((feature, i) => (
          <div key={i} style={{
            background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
            padding: '32px',
            borderRadius: '20px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
            border: '1px solid rgba(226, 232, 240, 0.8)',
            transition: 'all 0.3s ease',
            textAlign: 'center'
          }}
          onMouseEnter={e => {
            e.currentTarget.style.transform = 'translateY(-8px)';
            e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.12)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';
          }}
          >
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>
              {feature.icon}
            </div>
            <h3 style={{
              fontSize: '20px',
              fontWeight: 700,
              color: '#0f172a',
              marginBottom: '12px'
            }}>
              {feature.title}
            </h3>
            <p style={{
              fontSize: '14px',
              color: '#64748b',
              lineHeight: '1.6'
            }}>
              {feature.desc}
            </p>
          </div>
        ))}
      </div>

      {/* Tech Stack */}
      <div style={{
        background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
        padding: '40px',
        borderRadius: '20px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
        border: '1px solid rgba(226, 232, 240, 0.8)',
        marginBottom: '40px'
      }}>
        <h2 style={{
          fontSize: '28px',
          fontWeight: 700,
          marginBottom: '24px',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          textAlign: 'center'
        }}>
          Technology Stack
        </h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '20px'
        }}>
          {[
            'React 18',
            'Vite',
            'React Router',
            'Leaflet Maps',
            'Express.js',
            'Node.js',
            'SQLite (sql.js)',
            'RESTful API'
          ].map((tech, i) => (
            <div key={i} style={{
              padding: '16px',
              background: 'rgba(102, 126, 234, 0.05)',
              borderRadius: '12px',
              textAlign: 'center',
              fontWeight: 600,
              color: '#667eea',
              border: '1px solid rgba(102, 126, 234, 0.2)'
            }}>
              {tech}
            </div>
          ))}
        </div>
      </div>

      {/* Footer Info */}
      <div style={{
        textAlign: 'center',
        padding: '40px',
        background: 'rgba(102, 126, 234, 0.05)',
        borderRadius: '20px',
        border: '1px solid rgba(102, 126, 234, 0.2)'
      }}>
        <div style={{
          fontSize: '16px',
          color: '#64748b',
          lineHeight: '1.8'
        }}>
          <p style={{ marginBottom: '12px', fontWeight: 600, color: '#0f172a' }}>
            Built with ❤️ for modern transportation management
          </p>
          <p style={{ fontSize: '14px' }}>
            TranspoVision is a complete fleet monitoring solution with real-time tracking,
            alert management, and interactive maps. Built with modern web technologies
            for optimal performance and user experience.
          </p>
        </div>
      </div>
    </div>
  );
}
