import React from 'react';
import { Navigate } from 'react-router-dom';
import { requireAuth } from '../services/auth';

export default function ProtectedRoute({ children }){
  if (!requireAuth()) {
    return <Navigate to="/login" replace />;
  }
  return children;
}
