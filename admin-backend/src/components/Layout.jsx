import React, { useState } from 'react'
import { Outlet, Link, useLocation, useNavigate, Navigate } from 'react-router-dom'
import { getCurrentUser } from '../utils/auth'

const navItems = [
  { path: '/dashboard', label: '仪表盘', icon: '📊' },
  { path: '/knowledge', label: '知识库', icon: '📚' },
  { path: '/knowledge/pending', label: '待审核', icon: '⏳' },
  { path: '/knowledge/import', label: '导入', icon: '📥' },
  { path: '/consults', label: '咨询管理', icon: '📋' },
]

export default function Layout() {
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const user = getCurrentUser()
  if (!user || (user.role !== 'admin' && user.role !== 'superadmin')) {
    return <Navigate to="/login" replace />
  }

  const handleLogout = () => {
    localStorage.removeItem('adminToken')
    navigate('/login')
  }

  return (
    <div className="flex h-screen bg-gray-100">
      {/* 侧边栏 */}
      <aside className={`${sidebarOpen ? 'w-56' : 'w-16'} bg-primary text-white transition-all duration-300 flex flex-col`}>
        <div className="p-4 flex items-center justify-between border-b border-blue-700">
          {sidebarOpen && (
            <h1 className="text-lg font-bold">鱼虾疫病诊断</h1>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1 hover:bg-blue-700 rounded"
          >
            {sidebarOpen ? '◀' : '▶'}
          </button>
        </div>

        <nav className="flex-1 py-4">
          {navItems.map(item => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center px-4 py-3 hover:bg-blue-700 transition-colors ${
                location.pathname === item.path ? 'bg-blue-800' : ''
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              {sidebarOpen && (
                <span className="ml-3 text-sm">{item.label}</span>
              )}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-blue-700">
          <button
            onClick={handleLogout}
            className="w-full py-2 text-sm hover:bg-blue-700 rounded transition-colors"
          >
            {sidebarOpen ? '退出登录' : '🚪'}
          </button>
        </div>
      </aside>

      {/* 主内容区 */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}
