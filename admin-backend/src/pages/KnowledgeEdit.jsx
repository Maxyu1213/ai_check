import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'

export default function KnowledgeEdit() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState({
    name: '',
    fullName: '',
    category: 'other',
    hazardLevel: 'medium',
    symptoms: [],
    recommendations: [],
    ctRules: {}
  })

  useEffect(() => {
    // TODO: 调用云函数获取知识详情
    setTimeout(() => {
      setFormData({
        name: 'EHP',
        fullName: '虾肠胞虫',
        category: 'parasite',
        hazardLevel: 'high',
        symptoms: ['肝胰腺萎缩', '空肠空胃', '体色发暗'],
        recommendations: ['使用碘制剂全池消毒', '加强水质管理', '投喂益生菌'],
        ctRules: { positive: '<28', suspicious: '28-35', negative: '>35' }
      })
      setLoading(false)
    }, 500)
  }, [id])

  const handleSubmit = (e) => {
    e.preventDefault()
    // TODO: 调用云函数更新知识
    alert('保存成功')
    navigate('/knowledge')
  }

  if (loading) return <div className="p-6 text-center">加载中...</div>

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">编辑知识条目</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 max-w-2xl">
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">疫病代号</label>
            <input
              type="text"
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
              className="w-full border rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">完整名称</label>
            <input
              type="text"
              value={formData.fullName}
              onChange={e => setFormData({...formData, fullName: e.target.value})}
              className="w-full border rounded px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">分类</label>
            <select
              value={formData.category}
              onChange={e => setFormData({...formData, category: e.target.value})}
              className="w-full border rounded px-3 py-2 text-sm"
            >
              <option value="virus">病毒</option>
              <option value="bacteria">细菌</option>
              <option value="parasite">寄生虫</option>
              <option value="other">其他</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">危害等级</label>
            <select
              value={formData.hazardLevel}
              onChange={e => setFormData({...formData, hazardLevel: e.target.value})}
              className="w-full border rounded px-3 py-2 text-sm"
            >
              <option value="high">高风险</option>
              <option value="medium">中风险</option>
              <option value="low">低风险</option>
            </select>
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">症状（每行一个）</label>
          <textarea
            value={formData.symptoms.join('\n')}
            onChange={e => setFormData({...formData, symptoms: e.target.value.split('\n').filter(s => s.trim())})}
            className="w-full border rounded px-3 py-2 text-sm h-24"
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">处置建议（每行一个）</label>
          <textarea
            value={formData.recommendations.join('\n')}
            onChange={e => setFormData({...formData, recommendations: e.target.value.split('\n').filter(r => r.trim())})}
            className="w-full border rounded px-3 py-2 text-sm h-32"
          />
        </div>

        <div className="flex gap-3 justify-end">
          <button
            type="button"
            onClick={() => navigate('/knowledge')}
            className="px-4 py-2 border rounded text-sm hover:bg-gray-50"
          >
            取消
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-primary text-white rounded text-sm hover:bg-blue-800"
          >
            保存
          </button>
        </div>
      </form>
    </div>
  )
}
