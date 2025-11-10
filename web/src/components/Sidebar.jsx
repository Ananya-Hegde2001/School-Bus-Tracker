import React from 'react'
import { Link, useLocation } from 'react-router-dom'

const Item = ({ to, label }) => {
  const { pathname } = useLocation()
  const active = pathname === to
  return (
    <Link to={to} className={`block px-3 py-2 rounded ${active ? 'bg-blue-600 text-white' : 'hover:bg-gray-100'}`}>
      {label}
    </Link>
  )
}

export default function Sidebar() {
  return (
    <aside className="w-60 border-r h-full p-3 bg-white">
      <div className="font-semibold mb-4">Menu</div>
      <nav className="space-y-1">
        <Item to="/" label="Live Map" />
        <Item to="/trips" label="Trips" />
        <Item to="/buses" label="Buses" />
        <Item to="/routes" label="Routes" />
        <Item to="/drivers" label="Drivers" />
      </nav>
    </aside>
  )
}
