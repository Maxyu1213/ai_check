import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { mockGetConsultDetail } from '../../utils/mock'
import { getSpeciesLabel, getOptionLabel } from '../../utils/mock'
import shrimpSymptoms from '../../data/shrimp-symptoms'
import fishSymptoms from '../../data/fish-symptoms'
import f from '../../utils/format'

export default function ReportView() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [consult, setConsult] = useState(null)
  const [loading, setLoading] = useState(true)
  const reportNo = 'R' + f.formatDate(new Date(), 'YYYYMMDD') + '-' + (id?.slice(-4) || '0000')

  useEffect(() => {
    loadData()
  }, [id])

  const loadData = async () => {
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

  const handlePrint = () => window.print()

  const findName = (id, isExternal) => {
    if (!consult) return id
    const groups = consult.speciesType === 'shrimp'
      ? (isExternal ? shrimpSymptoms.external : shrimpSymptoms.internal)
      : (isExternal ? fishSymptoms.external : fishSymptoms.internal)
    for (const g of groups) {
      const s = g.symptoms.find(s => s.id === id)
      if (s) return s.name
    }
    return id
  }

  const getSymptomNames = (ids, isExternal) => {
    if (!ids || ids.length === 0) return null
    if (isExternal ? consult.symptomLabels : consult.internalSymptomLabels) {
      return isExternal ? consult.symptomLabels : consult.internalSymptomLabels
    }
    return ids.map(id => findName(id, isExternal)).join('、')
  }

  const diagnosis = consult?.diagnosis
  const severityLabel = diagnosis?.severity === 'high' ? '高风险'
    : diagnosis?.severity === 'medium' ? '中风险'
    : diagnosis?.severity === 'low' ? '低风险' : ''

  const statusLabel = consult?.status === 'pending' ? '待诊断'
    : consult?.status === 'analyzing' ? '分析中'
    : consult?.status === 'completed' ? '已完成'
    : consult?.status === 'failed' ? '失败' : ''

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-400 text-sm">加载中...</div>
      </div>
    )
  }

  if (!consult) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-400 text-sm">咨询不存在</div>
      </div>
    )
  }

  const Label = ({ label, value }) => (
    <div className="flex justify-between py-1 border-b border-gray-50 print:py-0.5">
      <span className="text-sm text-gray-500 print:text-[9pt]">{label}</span>
      <span className="text-sm text-gray-800 font-medium print:text-[9pt]">{value || '未填写'}</span>
    </div>
  )

  const externalNames = getSymptomNames(consult.symptoms, true)
  const internalNames = getSymptomNames(consult.internalSymptoms, false)

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="no-print max-w-4xl mx-auto px-4 py-4 flex gap-3">
        <button onClick={() => navigate(-1)}
          className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50"
        >返回</button>
        <button onClick={handlePrint}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
        >🖨️ 下载/打印 PDF</button>
      </div>

      <div className="max-w-4xl mx-auto px-4 pb-12">
        <div id="report-content" className="bg-white shadow-lg rounded-lg p-8 md:p-12 relative overflow-hidden print:p-6">
          <div className="report-watermark">科艺普检测</div>

          <div className="text-center mb-4 print:mb-2">
            <h1 className="text-2xl font-bold text-gray-900 mb-1 print:text-xl">科艺普鱼虾疫病诊断报告</h1>
            <p className="text-sm text-gray-400 print:text-[9pt]">
              报告编号：{reportNo}
              <span className="mx-2">|</span>
              打印日期：{f.formatDate(new Date(), 'YYYY-MM-DD')}
            </p>
          </div>

          <div className="report-section print:mt-1">
            <h2 className="text-sm font-bold text-gray-800 mb-1.5 pb-1 border-b-2 border-blue-600 print:text-[10pt] print:mb-1">一、客户与养殖信息</h2>
            <div className="grid grid-cols-2 gap-x-6 print:gap-x-4">
              <Label label="客户姓名" value={consult.customerName} />
              <Label label="联系电话" value={consult.phoneNumber === '0' || !consult.phoneNumber ? '未填写' : consult.phoneNumber} />
              <Label label="养殖品种" value={`${consult.speciesType === 'shrimp' ? '虾类' : '鱼类'} - ${getSpeciesLabel(consult.speciesType, consult.species)}`} />
              <Label label="养殖模式" value={getOptionLabel('farmingMode', consult.farmingMode)} />
              <Label label="养殖面积" value={getOptionLabel('area', consult.area)} />
              <Label label="养殖阶段" value={getOptionLabel('stage', consult.stage)} />
              <Label label="存塘密度" value={getOptionLabel('density', consult.density)} />
              <Label label="提交时间" value={consult.createdAt} />
            </div>
          </div>

          <div className="report-section mt-3 print:mt-1">
            <h2 className="text-sm font-bold text-gray-800 mb-1.5 pb-1 border-b-2 border-blue-600 print:text-[10pt] print:mb-1">二、症状信息</h2>
            {externalNames && (
              <div className="mb-0.5">
                <span className="text-sm text-gray-500 print:text-[9pt]">外部症状：</span>
                <span className="text-sm text-gray-800 ml-1 print:text-[9pt]">{externalNames}</span>
              </div>
            )}
            {internalNames && (
              <div className="mb-0.5">
                <span className="text-sm text-gray-500 print:text-[9pt]">内部症状：</span>
                <span className="text-sm text-gray-800 ml-1 print:text-[9pt]">{internalNames}</span>
              </div>
            )}
            {consult.symptomCategoryStatus && Object.entries(consult.symptomCategoryStatus).filter(([, v]) => v).length > 0 && (
              <div className="mb-0.5">
                <span className="text-sm text-gray-500 print:text-[9pt]">外部症状分类：</span>
                {Object.entries(consult.symptomCategoryStatus).filter(([, v]) => v).map(([cat, status]) => (
                  <span key={cat} className="text-sm text-gray-800 ml-1 print:text-[9pt]">
                    {cat}：{status === 'no_symptom' ? '无症状' : '不清楚'}
                  </span>
                ))}
              </div>
            )}
            {consult.internalSymptomCategoryStatus && Object.entries(consult.internalSymptomCategoryStatus).filter(([, v]) => v).length > 0 && (
              <div className="mb-0.5">
                <span className="text-sm text-gray-500 print:text-[9pt]">内部症状分类：</span>
                {Object.entries(consult.internalSymptomCategoryStatus).filter(([, v]) => v).map(([cat, status]) => (
                  <span key={cat} className="text-sm text-gray-800 ml-1 print:text-[9pt]">
                    {cat}：{status === 'no_symptom' ? '无症状' : '不清楚'}
                  </span>
                ))}
              </div>
            )}
            <div className="grid grid-cols-2 gap-x-6 border-t border-gray-50 pt-1 print:gap-x-4">
              <Label label="发病时间" value={consult.deathDate} />
              <Label label="死亡趋势" value={getOptionLabel('deathTrend', consult.deathTrend)} />
              <Label label="日死亡率" value={getOptionLabel('dailyMortality', consult.dailyMortality)} />
              <Label label="累计死亡率" value={getOptionLabel('cumulativeMortality', consult.cumulativeMortality)} />
              <Label label="发病周期" value={getOptionLabel('outbreakCycle', consult.outbreakCycle)} />
            </div>
          </div>

          <div className="report-section mt-3 print:mt-1">
            <h2 className="text-sm font-bold text-gray-800 mb-1.5 pb-1 border-b-2 border-blue-600 print:text-[10pt] print:mb-1">三、水质参数</h2>
            <div className="grid grid-cols-3 gap-x-6 print:gap-x-4">
              <Label label="水温" value={consult.waterTemp ? `${consult.waterTemp}℃` : ''} />
              <Label label="pH值" value={getOptionLabel('ph', consult.ph)} />
              <Label label="溶氧量" value={getOptionLabel('dissolvedOxygen', consult.dissolvedOxygen)} />
            </div>
          </div>

          {consult.medications?.length > 0 && (
            <div className="report-section mt-3 print:mt-1">
              <h2 className="text-sm font-bold text-gray-800 mb-1.5 pb-1 border-b-2 border-blue-600 print:text-[10pt] print:mb-1">四、用药与检测</h2>
              <div className="grid grid-cols-2 gap-x-6 print:gap-x-4">
                <Label label="近期用药" value={consult.medications.map(m => getOptionLabel('medication', m)).join('、')} />
                <Label label="其他药物" value={consult.otherMedication || '无'} />
                <Label label="是否检测" value={consult.hasTested === 'yes' ? '是' : '否'} />
                <Label label="检测项目" value={consult.testItems?.map(t => getOptionLabel('testItems', t)).join('、') || '无'} />
              </div>
            </div>
          )}

          {diagnosis ? (
            <div className={`report-section mt-3 ${diagnosis.severity === 'high' ? 'border-l-4 border-red-500 pl-4' : diagnosis.severity === 'medium' ? 'border-l-4 border-yellow-500 pl-4' : 'border-l-4 border-green-500 pl-4'}`}>
              <h2 className="text-sm font-bold text-gray-800 mb-1.5 pb-1 border-b-2 border-blue-600 print:text-[10pt] print:mb-1">五、AI 诊断结论</h2>

              <div className="flex items-center gap-3 mb-2 p-2.5 bg-blue-50 rounded-lg print:p-1.5">
                <span className="text-sm font-medium text-blue-800 print:text-[9pt]">诊断疫病：{diagnosis.diseaseName || diagnosis.disease}</span>
                {severityLabel && (
                  <span className={`px-2 py-0.5 rounded text-xs font-medium print:text-[8pt] ${
                    diagnosis.severity === 'high' ? 'bg-red-100 text-red-700'
                    : diagnosis.severity === 'medium' ? 'bg-yellow-100 text-yellow-700'
                    : 'bg-green-100 text-green-700'
                  }`}>{severityLabel}</span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-x-6 mb-2 print:gap-x-4">
                <Label label="疫病编号" value={diagnosis.disease} />
                <Label label="诊断时间" value={diagnosis.diagnosedAt} />
                <Label label="诊断方式" value={diagnosis.diagnosedBy || 'AI'} />
              </div>

              {diagnosis.analysis && (
                <div className="mb-2">
                  <span className="text-sm text-gray-500 block mb-0.5 print:text-[9pt]">分析过程：</span>
                  <div className="text-sm text-gray-700 whitespace-pre-line bg-gray-50 rounded-lg p-3 print:text-[9pt] print:p-2">{diagnosis.analysis}</div>
                </div>
              )}

              {diagnosis.advice && (
                <div>
                  <span className="text-sm text-gray-500 block mb-0.5 print:text-[9pt]">处置建议：</span>
                  <div className="text-sm text-gray-700 whitespace-pre-line bg-green-50 rounded-lg p-3 print:text-[9pt] print:p-2">{diagnosis.advice}</div>
                </div>
              )}
            </div>
          ) : (
            <div className="report-section mt-3">
              <h2 className="text-sm font-bold text-gray-800 mb-1.5 pb-1 border-b-2 border-blue-600 print:text-[10pt]">五、AI 诊断结论</h2>
              <div className="p-4 bg-yellow-50 rounded-lg text-sm text-yellow-700 print:text-[9pt] print:p-2">
                {statusLabel === '待诊断' ? '该咨询尚未完成 AI 分析，暂无诊断结果。' : 'AI 诊断结果尚未生成。'}
              </div>
            </div>
          )}

          <div className="mt-4 pt-3 border-t border-gray-200 text-center text-xs text-gray-400 print:text-[8pt] print:mt-2">
            <p>本报告由鱼虾疫病诊断系统 AI 自动生成，仅供参考，不构成专业兽医诊断意见。</p>
            <p className="mt-0.5">报告编号：{reportNo} | 如需纸质版请使用浏览器打印功能</p>
          </div>
        </div>
      </div>
    </div>
  )
}
