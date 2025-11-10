import React, { useState } from 'react'
import { useAuth } from '../state/auth.jsx'

export default function Login() {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await login(email, password)
      // redirect to dashboard
      window.location.replace('/')
    } catch (e) {
      setError(e?.response?.data?.message || 'Login failed')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form onSubmit={submit} className="bg-white p-8 rounded shadow w-full max-w-sm space-y-4">
        <h1 className="text-2xl font-semibold">Dashboard Login</h1>
        {error && <div className="text-red-600 text-sm">{error}</div>}
  <input required className="w-full border rounded px-3 py-2" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
  <input required type="password" className="w-full border rounded px-3 py-2" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} />
  <button type="submit" className="w-full bg-blue-600 text-white rounded py-2 hover:bg-blue-700">Login</button>
      </form>
    </div>
  )
}
