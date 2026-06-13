import React, { useState, useEffect } from 'react'

export default function ConsultList() {
  const [consults, setConsults] = useState([])
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState('all')

  useEffect(() => {
    // TODO: 调用云函数获取咨询列表
    setTimeout(() => {
      setConsults([
        { _id: '1', speciesType: 'shrimp', species: '南美白对虾', status: 'pending', createdAt: '2026-06-01 10:30', symptomCount: 5 },
        { _id: '2', speciesType: 'fish', species: '草鱼', status: 'completed', createdAt: '2026-05-31 15:20', symptomCount: 3 },
        { _id: '3', speciesType: 'shrimp', species: '斑节对虾', status: 'analyzing', createdAt: '2026-05-31 09:15', symptomCount: 7 },
      ])
      setLoading(false)
    }, 500)
  }, [])

  const statusMap = {
    pending: { text: '待诊断', class: 'bg-yellow-100 text-yellow-700' },
    analyzing: { text: '分析中', class: 'bg-blue-100 text-blue-700' },
    completed: { text: '已完成', class: 'bg-green-100 text-green-700' },
    failed: { text: '失败', class: 'bg-red-100 text-red-700' }
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">咨询管理</h1>

      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="flex gap-3">
          {['all', 'pending', 'analyzing', 'completed'].map(s => (
            <button
              key={s}
              onClick={() => setStatus(s)}
              className={`px-3 py-1 rounded text-sm ${
                status === s ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {s === 'all' ? '全部' : statusMap[s].text}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">品种</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">症状数</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">提交时间</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">状态</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr><td colSpan="4" className="px-4 py-8 text-center text-gray-500">加载中...</td></tr>
            ) : consults.length === 0 ? (
              <tr><td colSpan="4" className="px-4 py-8 text-center text-gray-500">暂无数据</td></tr>
            ) : (
              consults.map(item => (
                <tr key={item._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm">{item.speciesType === 'shrimp' ? '🦐' : '🐟'} {item.species}</td>
                  <td className="px-4 py-3 text-sm">{item.symptomCount}</td>
                  <td className="px-4 py-3 text-sm">{item.createdAt}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-xs ${statusMap[item.status].class}`}>
                      {statusMap[item.status].text}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
