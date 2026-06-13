import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { mockGetConsultDetail } from '../../utils/mock'
import { getSpeciesLabel, getOptionLabel } from '../../utils/mock'
import shrimpSymptoms from '../../data/shrimp-symptoms'
import fishSymptoms from '../../data/fish-symptoms'

const statusConfig = {
  pending: { label: '待诊断', className: 'bg-yellow-100 text-yellow-700' },
  analyzing: { label: '分析中', className: 'bg-blue-100 text-blue-700' },
  completed: { label: '已完成', className: 'bg-green-100 text-green-700' },
  failed: { label: '失败', className: 'bg-red-100 text-red-700' }
}

const severityConfig = {
  high: { label: '高风险', className: 'bg-red-100 text-red-700' },
  medium: { label: '中风险', className: 'bg-yellow-100 text-yellow-700' },
  low: { label: '低风险', className: 'bg-green-100 text-green-700' }
}

export default function ConsultDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [consult, setConsult] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDetail()
  }, [id])

  const loadDetail = async () => {
    setLoading(true)
    try {
      const res = await mockGetConsultDetail(id)
      setConsult(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-400 text-sm">加载中...</div>
      </div>
    )
  }

  if (!consult) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-400 text-sm">咨询不存在</div>
      </div>
    )
  }

  const statusInfo = statusConfig[consult.status] || {}
  const diagnosis = consult.diagnosis
  const sevInfo = diagnosis ? severityConfig[diagnosis.severity] : {}

  const findSymptomName = (id, isExternal) => {
    const groups = consult.speciesType === 'shrimp'
      ? (isExternal ? shrimpSymptoms.external : shrimpSymptoms.internal)
      : (isExternal ? fishSymptoms.external : fishSymptoms.internal)
    for (const g of groups) {
      const s = g.symptoms.find(s => s.id === id)
      if (s) return s.name
    }
    return id
  }

  const InfoRow = ({ label, value }) => (
    <div className="flex justify-between py-2 border-b border-gray-50 last:border-0">
      <span className="text-xs text-gray-400">{label}</span>
      <span className="text-xs text-gray-700">{value || '未填写'}</span>
    </div>
  )

  const TagList = ({ items }) => (
    <div className="flex flex-wrap gap-1 mt-1">
      {(items || []).map((item, i) => (
        <span key={i} className="px-2 py-0.5 bg-gray-100 rounded text-xs text-gray-600">{item}</span>
      ))}
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white sticky top-0 z-10 shadow-sm px-4 py-3 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-gray-600 text-lg">‹</button>
        <h1 className="text-lg font-bold text-gray-800 flex-1">咨询详情</h1>
        {consult.status && (
          <span className={`px-2 py-0.5 rounded text-xs ${statusInfo.className}`}>
            {statusInfo.label}
          </span>
        )}
      </div>

      <div className="px-4 mt-3 space-y-3">
        <div className="bg-white rounded-xl p-4">
          <h2 className="text-sm font-medium text-gray-800 mb-3">基础信息</h2>
          <InfoRow label="客户姓名" value={consult.customerName || '未填写'} />
          <InfoRow label="电话号码" value={consult.phoneNumber === '0' || !consult.phoneNumber ? '未填写' : consult.phoneNumber} />
          <InfoRow label="品种" value={`${consult.speciesType === 'shrimp' ? '🦐' : '🐟'} ${getSpeciesLabel(consult.speciesType, consult.species)}`} />
          <InfoRow label="养殖模式" value={getOptionLabel('farmingMode', consult.farmingMode)} />
          <InfoRow label="养殖面积" value={getOptionLabel('area', consult.area)} />
          <InfoRow label="养殖阶段" value={getOptionLabel('stage', consult.stage)} />
          <InfoRow label="存塘密度" value={getOptionLabel('density', consult.density)} />
          <InfoRow label="提交时间" value={consult.createdAt} />
        </div>

        <div className="bg-white rounded-xl p-4">
          <h2 className="text-sm font-medium text-gray-800 mb-3">症状信息</h2>
          {consult.symptoms?.length > 0 && (
            <div className="mb-2">
              <div className="text-xs text-gray-400 mb-1">外部症状</div>
              <TagList items={consult.symptoms.map(id => findSymptomName(id, true))} />
            </div>
          )}
          {consult.internalSymptoms?.length > 0 && (
            <div>
              <div className="text-xs text-gray-400 mb-1">内部症状</div>
              <TagList items={consult.internalSymptoms.map(id => findSymptomName(id, false))} />
            </div>
          )}
        </div>

        {(consult.waterTemp || consult.ph || consult.dissolvedOxygen) && (
          <div className="bg-white rounded-xl p-4">
            <h2 className="text-sm font-medium text-gray-800 mb-3">水质参数</h2>
            <InfoRow label="水温" value={consult.waterTemp ? `${consult.waterTemp}℃` : ''} />
            <InfoRow label="pH值" value={getOptionLabel('ph', consult.ph)} />
            <InfoRow label="溶氧量" value={getOptionLabel('dissolvedOxygen', consult.dissolvedOxygen)} />
          </div>
        )}

        {diagnosis && (
          <div className="bg-white rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-medium text-gray-800">诊断结果</h2>
              {sevInfo.className && (
                <span className={`px-2 py-0.5 rounded text-xs ${sevInfo.className}`}>
                  {sevInfo.label}
                </span>
              )}
            </div>
            <div className="p-3 bg-blue-50 rounded-lg mb-3">
              <div className="text-xs text-blue-800 font-medium">{diagnosis.diseaseName || diagnosis.disease}</div>
            </div>
            <div className="space-y-2">
              {diagnosis.visualSymptoms?.length > 0 && (
                <div>
                  <div className="text-xs text-gray-400 mb-1">识别症状</div>
                  <TagList items={diagnosis.visualSymptoms} />
                </div>
              )}
              {diagnosis.analysis && (
                <div>
                  <div className="text-xs text-gray-400 mb-1">分析过程</div>
                  <div className="text-xs text-gray-700 whitespace-pre-line bg-gray-50 rounded-lg p-3">
                    {diagnosis.analysis}
                  </div>
                </div>
              )}
              {diagnosis.advice && (
                <div>
                  <div className="text-xs text-gray-400 mb-1">处置建议</div>
                  <div className="text-xs text-gray-700 whitespace-pre-line bg-green-50 rounded-lg p-3">
                    {diagnosis.advice}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {consult.status === 'pending' && (
          <div className="text-center py-8 text-gray-400 text-sm">
            AI 分析正在进行中，请稍后查看...
          </div>
        )}

        <div className="no-print px-4 pb-6">
          <button
            onClick={() => navigate(`/report/${id}`)}
            className="w-full py-3 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors"
          >📄 查看/下载诊断报告</button>
        </div>
      </div>
    </div>
  )
}
