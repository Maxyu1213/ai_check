import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { mockGetConsults } from '../../utils/mock'
import { getSpeciesLabel, getOptionLabel } from '../../utils/mock'

const statusConfig = {
  pending: { label: '待诊断', className: 'bg-yellow-100 text-yellow-700' },
  analyzing: { label: '分析中', className: 'bg-blue-100 text-blue-700' },
  completed: { label: '已完成', className: 'bg-green-100 text-green-700' },
  failed: { label: '失败', className: 'bg-red-100 text-red-700' }
}

export default function ConsultList() {
  const navigate = useNavigate()
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState('all')
  const [searchName, setSearchName] = useState('')

  useEffect(() => {
    loadData()
  }, [status])

  const loadData = async () => {
    setLoading(true)
    try {
      const res = await mockGetConsults({ status })
      setList(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const speciesIcon = (type) => type === 'shrimp' ? '🦐' : '🐟'

  const filteredList = list.filter(item => {
    if (searchName && !item.customerName?.toLowerCase().includes(searchName.toLowerCase())) return false
    return true
  })

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white sticky top-0 z-10 shadow-sm">
        <div className="px-4 py-4">
          <h1 className="text-lg font-bold text-gray-800">我的咨询</h1>
        </div>
        <div className="px-4 pb-2">
          <input
            type="text" value={searchName}
            onChange={e => setSearchName(e.target.value)}
            placeholder="🔍 按客户姓名搜索"
            className="w-full border rounded-lg px-3 py-2 text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
          />
        </div>
        <div className="px-4 pb-3 flex gap-2 overflow-x-auto">
          {[
            { key: 'all', label: '全部' },
            { key: 'pending', label: '待诊断' },
            { key: 'analyzing', label: '分析中' },
            { key: 'completed', label: '已完成' },
          ].map(s => (
            <button
              key={s.key}
              onClick={() => setStatus(s.key)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                status === s.key
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >{s.label}</button>
          ))}
        </div>
      </div>

      <div className="px-4 mt-3 space-y-3">
        {loading ? (
          <div className="text-center text-gray-400 py-12 text-sm">加载中...</div>
        ) : filteredList.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-4xl mb-2">📋</div>
            <div className="text-gray-400 text-sm">{searchName ? '未找到匹配记录' : '暂无咨询记录'}</div>
            <button
              onClick={() => navigate('/consult/create/step1')}
              className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-xl text-sm"
            >发起新咨询</button>
          </div>
        ) : (
          filteredList.map(item => {
            const statusInfo = statusConfig[item.status] || { label: item.status, className: 'bg-gray-100 text-gray-600' }
            return (
              <div
                key={item._id}
                onClick={() => navigate(`/consult/detail/${item._id}`)}
                className="bg-white rounded-xl p-4 shadow-sm active:scale-[0.99] transition-transform cursor-pointer"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{speciesIcon(item.speciesType)}</span>
                    <span className="font-medium text-gray-800 text-sm">
                      {getSpeciesLabel(item.speciesType, item.species)}
                    </span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-xs ${statusInfo.className}`}>
                    {statusInfo.label}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <span>👤 {item.customerName || '未知客户'}</span>
                  <span>|</span>
                  <span>{item.createdAt}</span>
                  {item.symptoms?.length > 0 && (
                    <>
                      <span>|</span>
                      <span>{item.symptoms.length}个症状</span>
                    </>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>

      <button
        onClick={() => navigate('/consult/create/step1')}
        className="fixed right-5 bottom-20 w-14 h-14 bg-blue-600 text-white rounded-full shadow-lg flex items-center justify-center text-2xl hover:bg-blue-700 transition-colors active:scale-95"
      >+</button>
    </div>
  )
}
