import React, { useEffect, useState } from 'react'
import { api } from '../api/client'
import { useAuth } from '../state/auth.jsx'

export default function Trips() {
  const { token } = useAuth()
  const [trips, setTrips] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ busId: '', routeId: '', passengers: '' })

  const load = async () => {
    if (!token) return
    setLoading(true); setError('')
    try {
      const { data } = await api.get('/api/trips')
      setTrips(data)
    } catch (e) { setError('Failed to load trips') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [token])

  const create = async (e) => {
    e.preventDefault(); setError('')
    try {
      const passengers = form.passengers.split(',').map(s => s.trim()).filter(Boolean)
      await api.post('/api/trips', { busId: form.busId, routeId: form.routeId, passengers })
      setForm({ busId: '', routeId: '', passengers: '' })
      load()
    } catch (e) { setError('Create failed') }
  }

  const action = async (id, type) => {
    try {
      await api.post(`/api/trips/${id}/${type}`)
      load()
    } catch {}
  }

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-xl font-semibold">Trips</h2>
      {error && <div className="text-red-600 text-sm">{error}</div>}
      <form onSubmit={create} className="grid gap-2 md:grid-cols-4 bg-white p-3 rounded border">
        <input required placeholder="Bus ID" value={form.busId} onChange={e=>setForm({...form,busId:e.target.value})} className="border px-2 py-1 rounded" />
        <input required placeholder="Route ID" value={form.routeId} onChange={e=>setForm({...form,routeId:e.target.value})} className="border px-2 py-1 rounded" />
        <input placeholder="Passenger User IDs (comma)" value={form.passengers} onChange={e=>setForm({...form,passengers:e.target.value})} className="border px-2 py-1 rounded col-span-2" />
        <button className="bg-blue-600 text-white rounded px-3 py-1" type="submit">Create Trip</button>
      </form>
      <div className="overflow-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="bg-gray-100">
              <th className="text-left p-2">ID</th>
              <th className="text-left p-2">Bus</th>
              <th className="text-left p-2">Route</th>
              <th className="text-left p-2">Status</th>
              <th className="text-left p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td className="p-2" colSpan="5">Loading…</td></tr>}
            {trips.map(t => (
              <tr key={t._id} className="border-t">
                <td className="p-2 font-mono">{t._id}</td>
                <td className="p-2">{t.busId}</td>
                <td className="p-2">{t.routeId}</td>
                <td className="p-2">{t.status}</td>
                <td className="p-2 space-x-2">
                  {t.status === 'scheduled' && <button onClick={()=>action(t._id,'start')} className="px-2 py-1 bg-green-600 text-white rounded">Start</button>}
                  {t.status === 'in-progress' && <button onClick={()=>action(t._id,'end')} className="px-2 py-1 bg-red-600 text-white rounded">End</button>}
                </td>
              </tr>
            ))}
            {!loading && trips.length===0 && <tr><td className="p-2" colSpan="5">No trips</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
