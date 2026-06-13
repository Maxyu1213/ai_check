import React from 'react'
import { Outlet, NavLink, Navigate } from 'react-router-dom'
import { isLoggedIn } from '../utils/auth'

const navItems = [
  { path: '/', label: '首页', icon: '🏠' },
  { path: '/consult/list', label: '咨询', icon: '📋' },
  { path: '/profile', label: '我的', icon: '👤' },
]

export default function CustomerLayout() {
  if (!isLoggedIn()) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="max-w-lg mx-auto relative min-h-screen bg-gray-50">
      <main className="pb-16">
        <Outlet />
      </main>
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t z-20">
        <div className="max-w-lg mx-auto flex">
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `flex-1 flex flex-col items-center py-2 text-xs transition-colors ${
                  isActive ? 'text-blue-600' : 'text-gray-400'
                }`
              }
            >
              <span className="text-xl mb-0.5">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
