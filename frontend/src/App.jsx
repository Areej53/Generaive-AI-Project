import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Signup from './pages/signup';
import Dashboard from './pages/Dashboard';
import MapView from './pages/MapView';
import Vehicles from './pages/Vehicles';
import Alerts from './pages/Alerts';
import About from './pages/About';
import Sidebar from './components/sidebar';
import Header from './components/Header';
import ProtectedRoute from './components/ProtectedRoute';

export default function App(){
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Sidebar />
        <div style={{flex:1}}>
          <Header />
          <div className="main-area">
            <Routes>
              <Route path="/login" element={<Login/>} />
              <Route path="/signup" element={<Signup/>} />

              <Route path="/" element={<ProtectedRoute><Dashboard/></ProtectedRoute>} />
              <Route path="/map" element={<ProtectedRoute><MapView/></ProtectedRoute>} />
              <Route path="/vehicles" element={<ProtectedRoute><Vehicles/></ProtectedRoute>} />
              <Route path="/alerts" element={<ProtectedRoute><Alerts/></ProtectedRoute>} />
              <Route path="/about" element={<About/>} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </div>
      </div>
    </BrowserRouter>
  );
}
