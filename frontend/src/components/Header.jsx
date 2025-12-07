import React from 'react';
import { useNavigate } from 'react-router-dom';
import { currentUser, logout } from '../services/auth';

export default function Header() {
  const nav = useNavigate();
  const user = currentUser();

  const handleLogout = () => {
    logout();
    nav('/login');
  };

  return (
    <header style={{
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '16px 32px',
      boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
      position: 'sticky',
      top: 0,
      zIndex: 1000,
      backdropFilter: 'blur(10px)'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        maxWidth: '100%'
      }}>
        {/* Logo Section */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            background: 'rgba(255,255,255,0.2)',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.3)'
          }}>
            <span style={{ fontSize: '24px' }}>🚛</span>
          </div>
          <div>
            <div style={{
              fontWeight: 800,
              fontSize: '20px',
              color: '#fff',
              letterSpacing: '-0.5px'
            }}>
              TranspoVision
            </div>
            <div style={{
              fontSize: '12px',
              color: 'rgba(255,255,255,0.8)',
              fontWeight: 500
            }}>
              Transportation Monitoring System
            </div>
          </div>
        </div>

        {/* User Section */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '16px'
        }}>
          {user ? (
            <>
              <div style={{
                textAlign: 'right',
                display: 'flex',
                flexDirection: 'column',
                gap: '2px'
              }}>
                <div style={{
                  fontWeight: 600,
                  color: '#fff',
                  fontSize: '14px'
                }}>
                  {user.username}
                </div>
                <div style={{
                  fontSize: '12px',
                  color: 'rgba(255,255,255,0.7)'
                }}>
                  {user.email}
                </div>
              </div>
              <button
                onClick={handleLogout}
                style={{
                  padding: '10px 20px',
                  background: 'rgba(255,255,255,0.2)',
                  color: '#fff',
                  border: '1px solid rgba(255,255,255,0.3)',
                  borderRadius: '10px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  backdropFilter: 'blur(10px)',
                  fontSize: '14px'
                }}
                onMouseEnter={e => {
                  e.target.style.background = 'rgba(255,255,255,0.3)';
                  e.target.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={e => {
                  e.target.style.background = 'rgba(255,255,255,0.2)';
                  e.target.style.transform = 'translateY(0)';
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <div style={{ color: 'rgba(255,255,255,0.8)' }}>
              Not signed in
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
