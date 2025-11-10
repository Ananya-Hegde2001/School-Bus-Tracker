import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import './index.css'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Trips from './pages/Trips.jsx'
import Sidebar from './components/Sidebar.jsx'
import { AuthProvider, useAuth } from './state/auth.jsx'

function ProtectedRoute({ children }) {
  const { token } = useAuth()
  if (!token) return <Navigate to="/login" replace />
  return children
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<ProtectedRoute>
            <div className="h-screen flex">
              <Sidebar />
              <div className="flex-1"><Dashboard /></div>
            </div>
          </ProtectedRoute>} />
          <Route path="/trips" element={<ProtectedRoute>
            <div className="h-screen flex">
              <Sidebar />
              <div className="flex-1 overflow-auto"><Trips /></div>
            </div>
          </ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </React.StrictMode>
)
