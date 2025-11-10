import React, { useEffect, useMemo, useState } from 'react'
import { GoogleMap, Marker, useLoadScript } from '@react-google-maps/api'
import { io } from 'socket.io-client'
import { useAuth } from '../state/auth.jsx'
import { api } from '../api/client'

const mapContainerStyle = { width: '100%', height: 'calc(100vh - 56px)' }
const center = { lat: 37.7749, lng: -122.4194 }

export default function Dashboard() {
  const { user, token, logout } = useAuth()
  const [buses, setBuses] = useState({})
  const { isLoaded } = useLoadScript({ googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '' })

  const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000'
  const socketPath = import.meta.env.VITE_SOCKET_PATH || '/socket.io'

  useEffect(() => {
    if (!token) return
    let mounted = true
    // initial fetch of last known locations
    api.get('/api/live/buses').then(({ data }) => {
      if (!mounted) return
      const initial = {}
      for (const b of data) initial[b.busId] = b
      setBuses(initial)
    }).catch(() => {})

    const socket = io(backendUrl, { path: socketPath, auth: { token } })
    socket.on('bus:location', (msg) => {
      setBuses(prev => ({ ...prev, [msg.busId]: msg }))
    })
    return () => { mounted = false; socket.disconnect() }
  }, [token, backendUrl, socketPath])

  if (!isLoaded) return <div>Loading map…</div>

  return (
    <div className="h-screen flex flex-col">
      <header className="h-14 px-4 flex items-center justify-between border-b bg-white">
        <div className="font-semibold">School Bus Dashboard</div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-600">{user?.name} ({user?.role})</span>
          <button onClick={logout} className="text-sm text-white bg-red-600 px-3 py-1 rounded">Logout</button>
        </div>
      </header>
      <GoogleMap mapContainerStyle={mapContainerStyle} zoom={12} center={center}>
        {Object.values(buses).map((b) => (
          <Marker key={b.busId} position={{ lat: b.coords.lat, lng: b.coords.lng }} />
        ))}
      </GoogleMap>
    </div>
  )
}
