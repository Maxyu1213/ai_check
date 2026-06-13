import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import options from '../../data/options'
import shrimpSymptoms from '../../data/shrimp-symptoms'
import fishSymptoms from '../../data/fish-symptoms'
import { mockCreateConsult, mockUploadFile, mockAiAnalyze } from '../../utils/mock'

const STEP1_KEY = 'consultFormStep1'
const STEP2_KEY = 'consultFormStep2'

export default function CreateStep3() {
  const navigate = useNavigate()
  const [waterTemp, setWaterTemp] = useState('')
  const [ph, setPh] = useState('')
  const [dissolvedOxygen, setDissolvedOxygen] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [sampleImages, setSampleImages] = useState([])
  const [pondImages, setPondImages] = useState([])
  const [reportImages, setReportImages] = useState([])

  const canSubmit = waterTemp && ph && dissolvedOxygen && sampleImages.length > 0

  const handleImageUpload = (type) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    const currentCount = type === 'report' ? reportImages.length
      : type === 'sample' ? sampleImages.length : pondImages.length
    input.multiple = currentCount < 9
    input.onchange = async (e) => {
      const files = Array.from(e.target.files)
      const urls = files.map(f => URL.createObjectURL(f))
      if (type === 'report') {
        setReportImages(prev => [...prev, ...urls].slice(0, 9))
      } else if (type === 'sample') {
        setSampleImages(prev => [...prev, ...urls].slice(0, 9))
      } else {
        setPondImages(prev => [...prev, ...urls].slice(0, 9))
      }
    }
    input.click()
  }

  const removeImage = (type, index) => {
    if (type === 'report') {
      setReportImages(prev => prev.filter((_, i) => i !== index))
    } else if (type === 'sample') {
      setSampleImages(prev => prev.filter((_, i) => i !== index))
    } else {
      setPondImages(prev => prev.filter((_, i) => i !== index))
    }
  }

  const handleSubmit = async () => {
    if (!canSubmit || submitting) return
    setSubmitting(true)
    try {
      const step1 = JSON.parse(sessionStorage.getItem(STEP1_KEY) || '{}')
      const step2 = JSON.parse(sessionStorage.getItem(STEP2_KEY) || '{}')

      const isShrimp = step1.speciesType === 'shrimp'
      const extSymptoms = isShrimp ? shrimpSymptoms.external : fishSymptoms.external
      const intSymptoms = isShrimp ? shrimpSymptoms.internal : fishSymptoms.internal

      const findLabel = (id, groups) => {
        for (const g of groups) {
          const s = g.symptoms.find(s => s.id === id)
          if (s) return s.name
        }
        return id
      }

      const symptomLabels = (step2.selectedSymptoms || [])
        .map(id => findLabel(id, extSymptoms)).join(',')
      const internalSymptomLabels = (step2.selectedInternalSymptoms || [])
        .map(id => findLabel(id, intSymptoms)).join(',')

      const consultData = {
        speciesType: step1.speciesType,
        species: step1.species,
        farmingMode: step1.farmingMode,
        area: step1.area,
        stage: step1.stage,
        density: step1.density,
        customerName: step1.customerName,
        phoneNumber: step1.phoneNumber || '0',
        symptoms: step2.selectedSymptoms,
        internalSymptoms: step2.selectedInternalSymptoms,
        symptomCategoryStatus: step2.symptomCategoryStatus,
        symptomLabels,
        internalSymptomLabels,
        internalSymptomCategoryStatus: step2.internalSymptomCategoryStatus,
        deathDate: step2.deathDate,
        deathTrend: step2.deathTrend,
        dailyMortality: step2.dailyMortality,
        cumulativeMortality: step2.cumulativeMortality,
        outbreakCycle: step2.outbreakCycle,
        medications: step2.medications,
        otherMedication: step2.otherMedication || '',
        hasTested: step2.hasTested,
        testItems: step2.testItems,
        waterTemp: parseFloat(waterTemp),
        ph,
        dissolvedOxygen,
        reportImages,
        sampleImages,
        pondImages
      }

      const res = await mockCreateConsult(consultData)
      sessionStorage.removeItem(STEP1_KEY)
      sessionStorage.removeItem(STEP2_KEY)

      mockAiAnalyze(res.data._id)

      navigate('/consult/list')
    } catch (err) {
      console.error('提交失败', err)
    } finally {
      setSubmitting(false)
    }
  }

  const ImageGrid = ({ images, type, label }) => (
    <div>
      <label className="block text-xs text-gray-500 mb-2">
        {label}
        {type === 'sample' && <span className="text-red-500"> *</span>}
      </label>
      <div className="flex flex-wrap gap-2">
        {images.map((url, i) => (
          <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden bg-gray-100">
            <img src={url} className="w-full h-full object-cover" alt="" />
            <button
              onClick={() => removeImage(type, i)}
              className="absolute top-0.5 right-0.5 w-5 h-5 bg-black/50 text-white rounded-full text-xs flex items-center justify-center"
            >✕</button>
          </div>
        ))}
        {images.length < 9 && (
          <button
            onClick={() => handleImageUpload(type)}
            className="w-20 h-20 rounded-lg border-2 border-dashed border-gray-200 flex flex-col items-center justify-center text-gray-400 hover:border-blue-300 transition-colors"
          >
            <span className="text-xl leading-none">+</span>
            <span className="text-xs mt-0.5">拍照/选图</span>
          </button>
        )}
      </div>
    </div>
  )

  return (
    <div className="px-4 pt-4 space-y-3 pb-24">
      <div className="bg-white rounded-xl p-4 space-y-4">
        <h2 className="text-sm font-medium text-gray-800">水质参数</h2>
        <div>
          <label className="block text-xs text-gray-500 mb-1">水温（℃）</label>
          <input
            type="number" value={waterTemp}
            onChange={e => setWaterTemp(e.target.value)}
            className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="请输入水温"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">pH值</label>
          <select value={ph} onChange={e => setPh(e.target.value)}
            className={`w-full border rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${ph ? 'text-gray-800' : 'text-gray-400'}`}
          >
            <option value="">请选择pH值</option>
            {options.ph.map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
            <option value="unknown">不清楚</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">溶氧量（mg/L）</label>
          <select value={dissolvedOxygen} onChange={e => setDissolvedOxygen(e.target.value)}
            className={`w-full border rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${dissolvedOxygen ? 'text-gray-800' : 'text-gray-400'}`}
          >
            <option value="">请选择溶氧量</option>
            {options.dissolvedOxygen.map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
            <option value="unknown">不清楚</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl p-4 space-y-4">
        <h2 className="text-sm font-medium text-gray-800">上传资料</h2>
        <div>
          <ImageGrid images={reportImages} type="report" label="检测报告照片（最多9张）" />
          <p className="text-xs text-gray-400 mt-1">请清晰拍摄完整检测报告，确保数据可见</p>
        </div>
        <ImageGrid images={sampleImages} type="sample" label="样品照片（最多9张）" />
        <ImageGrid images={pondImages} type="pond" label="池塘/水体照片（最多9张）" />
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t flex gap-3">
        <button onClick={() => navigate('/consult/create/step2')}
          className="flex-1 py-3 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50 transition-colors"
        >上一步</button>
        <button onClick={handleSubmit} disabled={!canSubmit || submitting}
          className="flex-1 py-3 bg-green-600 text-white rounded-xl text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-green-700 transition-colors"
        >{submitting ? '提交中...' : '提交咨询'}</button>
      </div>
    </div>
  )
}
