import React, { useState, useEffect } from 'react'

export default function KnowledgePending() {
  const [pending, setPending] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // TODO: 调用云函数获取待审核列表
    setTimeout(() => {
      setPending([
        { _id: '1', name: 'DIV1', fullName: '虹彩病毒', category: 'virus', hazardLevel: 'high', symptoms: ['体色发暗', '游塘'], recommendations: ['隔离病虾', '加强消毒'], source: 'ai', analysisCount: 3 },
        { _id: '2', name: 'EMS', fullName: '早期死亡综合征', category: 'bacteria', hazardLevel: 'high', symptoms: ['肝胰腺萎缩', '空肠空胃'], recommendations: ['改善水质', '使用抗生素'], source: 'ai', analysisCount: 5 },
      ])
      setLoading(false)
    }, 500)
  }, [])

  const handleAudit = (id, action) => {
    // TODO: 调用云函数审核
    setPending(pending.filter(item => item._id !== id))
    alert(action === 'approve' ? '审核通过' : '已拒绝')
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">待审核知识</h1>

      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-8 text-gray-500">加载中...</div>
        ) : pending.length === 0 ? (
          <div className="text-center py-8 text-gray-500">暂无待审核条目</div>
        ) : (
          pending.map(item => (
            <div key={item._id} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-primary">{item.name}</h3>
                  <p className="text-sm text-gray-500">{item.fullName}</p>
                </div>
                <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs">
                  AI生成
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                <div>
                  <span className="text-gray-500">分类：</span>
                  <span>{item.category}</span>
                </div>
                <div>
                  <span className="text-gray-500">危害等级：</span>
                  <span>{item.hazardLevel}</span>
                </div>
                <div>
                  <span className="text-gray-500">分析次数：</span>
                  <span>{item.analysisCount}</span>
                </div>
              </div>

              <div className="mb-4">
                <span className="text-gray-500 text-sm">症状：</span>
                <div className="flex flex-wrap gap-2 mt-1">
                  {item.symptoms.map((s, i) => (
                    <span key={i} className="px-2 py-1 bg-gray-100 rounded text-xs">{s}</span>
                  ))}
                </div>
              </div>

              <div className="mb-4">
                <span className="text-gray-500 text-sm">处置建议：</span>
                <ul className="mt-1 text-sm">
                  {item.recommendations.map((r, i) => (
                    <li key={i} className="text-gray-700">• {r}</li>
                  ))}
                </ul>
              </div>

              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => handleAudit(item._id, 'reject')}
                  className="px-4 py-2 border border-red-300 text-red-600 rounded text-sm hover:bg-red-50"
                >
                  拒绝
                </button>
                <button
                  onClick={() => handleAudit(item._id, 'approve')}
                  className="px-4 py-2 bg-green-600 text-white rounded text-sm hover:bg-green-700"
                >
                  通过
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
