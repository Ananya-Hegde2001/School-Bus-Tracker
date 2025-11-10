import React, { useContext, useState, useEffect } from 'react'
import { api, setAuthToken } from '../api/client'

const AuthCtx = React.createContext(null)
export function AuthProvider({ children }) {
  const [token, setToken] = useState(null)
  const [user, setUser] = useState(null)

  useEffect(() => {
    // persist in memory for refresh within SPA session
    setAuthToken(token)
  }, [token])

  const login = async (email, password) => {
    const { data } = await api.post('/api/auth/login', { email, password })
    setToken(data.token)
    setUser(data.user)
    setAuthToken(data.token)
  }

  const logout = () => { setToken(null); setUser(null) }

  return <AuthCtx.Provider value={{ token, user, login, logout }}>{children}</AuthCtx.Provider>
}
export const useAuth = () => useContext(AuthCtx)
