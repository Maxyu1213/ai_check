import React from 'react'

export default function Dashboard() {
  const stats = {
    totalConsults: 128,
    pendingConsults: 12,
    completedConsults: 116,
    totalKnowledge: 45,
    pendingKnowledge: 8,
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">仪表盘</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm text-gray-500 mb-1">总咨询数</div>
          <div className="text-3xl font-bold text-primary">{stats.totalConsults}</div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm text-gray-500 mb-1">待诊断</div>
          <div className="text-3xl font-bold text-yellow-500">{stats.pendingConsults}</div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm text-gray-500 mb-1">已完成</div>
          <div className="text-3xl font-bold text-green-500">{stats.completedConsults}</div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm text-gray-500 mb-1">知识库条目</div>
          <div className="text-3xl font-bold text-primary">{stats.totalKnowledge}</div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm text-gray-500 mb-1">待审核知识</div>
          <div className="text-3xl font-bold text-yellow-500">{stats.pendingKnowledge}</div>
        </div>
      </div>

      <div className="mt-6 bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold mb-4">快捷操作</h2>
        <div className="flex gap-4">
          <a href="/knowledge/pending" className="px-4 py-2 bg-yellow-100 text-yellow-700 rounded hover:bg-yellow-200">
            审核知识 ({stats.pendingKnowledge})
          </a>
          <a href="/knowledge/import" className="px-4 py-2 bg-blue-100 text-blue-700 rounded hover:bg-blue-200">
            导入知识
          </a>
          <a href="/consults" className="px-4 py-2 bg-green-100 text-green-700 rounded hover:bg-green-200">
            查看咨询
          </a>
        </div>
      </div>
    </div>
  )
}
