import React from 'react'
import { useNavigate } from 'react-router-dom'
import { getCurrentUser, logout, isAdmin } from '../../utils/auth'

export default function Profile() {
  const navigate = useNavigate()
  const user = getCurrentUser()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const menuItems = [
    { icon: '📋', label: '我的咨询', path: '/consult/list' },
    ...(isAdmin() ? [
      { icon: '🔧', label: '诊断管理', path: '/admin/dashboard' },
      { icon: '📚', label: '知识库管理', path: '/admin/knowledge' },
    ] : []),
  ]

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white px-5 pt-12 pb-8">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-3xl">
            {user?.name?.charAt(0) || '👤'}
          </div>
          <div>
            <div className="text-lg font-bold">{user?.name || '未登录'}</div>
            <div className="text-blue-200 text-xs mt-0.5">
              {user?.role === 'admin' || user?.role === 'superadmin' ? '管理员' : '养殖户'}
            </div>
            {user?.phone && (
              <div className="text-blue-200 text-xs mt-0.5">{user.phone}</div>
            )}
          </div>
        </div>
      </div>

      <div className="px-4 -mt-4 space-y-2">
        {menuItems.map((item, i) => (
          <div
            key={i}
            onClick={() => navigate(item.path)}
            className="bg-white rounded-xl p-4 flex items-center justify-between shadow-sm active:scale-[0.98] transition-transform cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="text-lg">{item.icon}</span>
              <span className="text-sm text-gray-700">{item.label}</span>
            </div>
            <span className="text-gray-300">›</span>
          </div>
        ))}
      </div>

      <div className="px-4 mt-6">
        <button
          onClick={handleLogout}
          className="w-full py-3 bg-white rounded-xl text-sm text-red-500 border border-red-100 hover:bg-red-50 transition-colors"
        >退出登录</button>
      </div>

      <div className="text-center mt-6 text-xs text-gray-300">
        鱼虾疫病诊断系统 v1.0
      </div>
    </div>
  )
}
