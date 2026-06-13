import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { setCurrentUser } from '../utils/auth'
import { mockLogin, mockAdminLogin } from '../utils/mock'

export default function Login() {
  const [tab, setTab] = useState('user')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    if (!username || !password) {
      setError('请输入用户名和密码')
      return
    }
    setLoading(true)
    try {
      const res = await mockLogin(username, password)
      setCurrentUser(res.data.user)
      localStorage.setItem('token', res.data.token)
      navigate('/')
    } catch (err) {
      setError(err.message || '登录失败')
    } finally {
      setLoading(false)
    }
  }

  const handleAdminLogin = async (e) => {
    e.preventDefault()
    setError('')
    if (!username || !password) {
      setError('请填写管理员用户名和密码')
      return
    }
    setLoading(true)
    try {
      const res = await mockAdminLogin(username, password)
      setCurrentUser(res.data.user)
      localStorage.setItem('token', res.data.token)
      navigate('/admin/dashboard')
    } catch (err) {
      setError(err.message || '管理员登录失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-600 to-blue-800 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="p-8 text-center">
          <div className="text-5xl mb-3">🐟</div>
          <h1 className="text-2xl font-bold text-gray-800">鱼虾疫病诊断</h1>
          <p className="text-gray-500 text-sm mt-1">AI 智能诊断系统</p>
        </div>

        <div className="flex border-b mx-6">
          <button
            onClick={() => setTab('user')}
            className={`flex-1 pb-3 text-sm font-medium text-center border-b-2 transition-colors ${
              tab === 'user' ? 'text-blue-600 border-blue-600' : 'text-gray-400 border-transparent'
            }`}
          >用户登录</button>
          <button
            onClick={() => setTab('admin')}
            className={`flex-1 pb-3 text-sm font-medium text-center border-b-2 transition-colors ${
              tab === 'admin' ? 'text-blue-600 border-blue-600' : 'text-gray-400 border-transparent'
            }`}
          >🔒 管理员</button>
        </div>

        <form onSubmit={tab === 'user' ? handleLogin : handleAdminLogin} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {tab === 'admin' ? '管理员用户名' : '用户名'}
            </label>
            <input type="text" value={username} onChange={e => setUsername(e.target.value)}
              className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder={tab === 'admin' ? '请输入管理员用户名' : '请输入用户名'} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {tab === 'admin' ? '管理员密码' : '密码'}
            </label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder={tab === 'admin' ? '请输入管理员密码' : '请输入密码'} />
          </div>

          {error && (
            <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm">{error}</div>
          )}

          <button type="submit" disabled={loading}
            className="w-full py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
          >{loading ? '处理中...' : tab === 'admin' ? '管理员登录' : '登录'}</button>

          <div className="text-center text-xs text-gray-400 space-y-1">
            <p>用户：任意用户名+密码登录</p>
            <p>管理员：admin / admin@123</p>
          </div>
        </form>
      </div>
    </div>
  )
}
