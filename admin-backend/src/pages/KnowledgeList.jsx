import React, { useState, useEffect } from 'react'

export default function KnowledgeList() {
  const [knowledge, setKnowledge] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')

  useEffect(() => {
    // TODO: 调用云函数获取知识库列表
    setTimeout(() => {
      setKnowledge([
        { _id: '1', name: 'EHP', fullName: '虾肠胞虫', category: 'parasite', hazardLevel: 'high', symptoms: ['肝胰腺萎缩', '空肠空胃'], recommendations: ['使用碘制剂消毒'], analysisCount: 15, status: 'approved' },
        { _id: '2', name: 'WSSV', fullName: '白斑综合征病毒', category: 'virus', hazardLevel: 'high', symptoms: ['白斑点', '红体'], recommendations: ['加强水质管理'], analysisCount: 23, status: 'approved' },
        { _id: '3', name: 'HLV', fullName: '高致病性弧菌', category: 'bacteria', hazardLevel: 'medium', symptoms: ['肝胰腺模糊'], recommendations: ['使用益生菌'], analysisCount: 8, status: 'approved' },
      ])
      setLoading(false)
    }, 500)
  }, [])

  const categoryMap = {
    virus: '病毒',
    bacteria: '细菌',
    parasite: '寄生虫',
    other: '其他'
  }

  const hazardMap = {
    high: { text: '高风险', class: 'bg-red-100 text-red-700' },
    medium: { text: '中风险', class: 'bg-yellow-100 text-yellow-700' },
    low: { text: '低风险', class: 'bg-green-100 text-green-700' }
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">知识库管理</h1>
        <div className="flex gap-3">
          <a href="/knowledge/import" className="px-4 py-2 bg-primary text-white rounded hover:bg-blue-800 text-sm">
            导入知识
          </a>
        </div>
      </div>

      {/* 筛选栏 */}
      <div className="bg-white rounded-lg shadow p-4 mb-6 flex gap-4">
        <input
          type="text"
          placeholder="搜索疫病名称..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="border rounded px-3 py-2 text-sm flex-1"
        />
        <select
          value={category}
          onChange={e => setCategory(e.target.value)}
          className="border rounded px-3 py-2 text-sm"
        >
          <option value="all">全部分类</option>
          <option value="virus">病毒</option>
          <option value="bacteria">细菌</option>
          <option value="parasite">寄生虫</option>
        </select>
      </div>

      {/* 表格 */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">疫病代号</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">完整名称</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">分类</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">危害等级</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">分析次数</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr><td colSpan="6" className="px-4 py-8 text-center text-gray-500">加载中...</td></tr>
            ) : knowledge.length === 0 ? (
              <tr><td colSpan="6" className="px-4 py-8 text-center text-gray-500">暂无数据</td></tr>
            ) : (
              knowledge.map(item => (
                <tr key={item._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-primary">{item.name}</td>
                  <td className="px-4 py-3 text-sm">{item.fullName}</td>
                  <td className="px-4 py-3 text-sm">{categoryMap[item.category] || item.category}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-xs ${hazardMap[item.hazardLevel]?.class}`}>
                      {hazardMap[item.hazardLevel]?.text}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm">{item.analysisCount}</td>
                  <td className="px-4 py-3">
                    <a href={`/knowledge/edit/${item._id}`} className="text-primary hover:underline text-sm">编辑</a>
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
