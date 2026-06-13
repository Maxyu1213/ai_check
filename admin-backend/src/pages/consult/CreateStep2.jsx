import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import shrimpSymptoms from '../../data/shrimp-symptoms'
import fishSymptoms from '../../data/fish-symptoms'
import options from '../../data/options'

const FORM_KEY = 'consultFormStep2'
const STEP1_KEY = 'consultFormStep1'

function buildEmptyCategoryStatus(symptomGroups) {
  const obj = {}
  symptomGroups.forEach(g => { obj[g.category] = '' })
  return obj
}

const step1Data = JSON.parse(sessionStorage.getItem(STEP1_KEY) || '{}')
const initialIsShrimp = step1Data?.speciesType === 'shrimp'
const initialExternal = initialIsShrimp ? shrimpSymptoms.external : fishSymptoms.external
const initialInternal = initialIsShrimp ? shrimpSymptoms.internal : fishSymptoms.internal

function buildInitialState() {
  const saved = sessionStorage.getItem(FORM_KEY)
  const defaults = {
    selectedSymptoms: [],
    selectedInternalSymptoms: [],
    symptomCategoryStatus: buildEmptyCategoryStatus(initialExternal),
    internalSymptomCategoryStatus: buildEmptyCategoryStatus(initialInternal),
    deathDate: '',
    deathTrend: '',
    dailyMortality: '',
    cumulativeMortality: '',
    outbreakCycle: '',
    medications: [],
    otherMedication: '',
    hasTested: '',
    testItems: []
  }
  return saved ? { ...defaults, ...JSON.parse(saved) } : defaults
}

export default function CreateStep2() {
  const navigate = useNavigate()

  const [state, setState] = useState(buildInitialState)

  useEffect(() => {
    sessionStorage.setItem(FORM_KEY, JSON.stringify(state))
  }, [state])

  const isShrimp = step1Data?.speciesType === 'shrimp'
  const externalSymptoms = isShrimp ? shrimpSymptoms.external : fishSymptoms.external
  const internalSymptoms = isShrimp ? shrimpSymptoms.internal : fishSymptoms.internal

  const toggleSymptom = (id, category) => {
    setState(prev => {
      const selected = prev.selectedSymptoms.includes(id)
        ? prev.selectedSymptoms.filter(x => x !== id)
        : [...prev.selectedSymptoms, id]
      return {
        ...prev,
        selectedSymptoms: selected,
        symptomCategoryStatus: { ...prev.symptomCategoryStatus, [category]: '' }
      }
    })
  }

  const toggleInternalSymptom = (id, category) => {
    setState(prev => {
      const selected = prev.selectedInternalSymptoms.includes(id)
        ? prev.selectedInternalSymptoms.filter(x => x !== id)
        : [...prev.selectedInternalSymptoms, id]
      return {
        ...prev,
        selectedInternalSymptoms: selected,
        internalSymptomCategoryStatus: { ...prev.internalSymptomCategoryStatus, [category]: '' }
      }
    })
  }

  const toggleCategorySpecial = (category, value, isExternal) => {
    setState(prev => {
      const key = isExternal ? 'symptomCategoryStatus' : 'internalSymptomCategoryStatus'
      const symptomKey = isExternal ? 'selectedSymptoms' : 'selectedInternalSymptoms'

      // 清空该分类下所有选中的症状
      const groups = isExternal ? externalSymptoms : internalSymptoms
      const group = groups.find(g => g.category === category)
      const categoryIds = group ? group.symptoms.map(s => s.id) : []
      const filteredIds = prev[symptomKey].filter(id => !categoryIds.includes(id))

      // 切花分类状态
      const newStatus = prev[key][category] === value ? '' : value

      return {
        ...prev,
        [key]: { ...prev[key], [category]: newStatus },
        [symptomKey]: newStatus ? filteredIds : prev[symptomKey]
      }
    })
  }

  const toggleMedication = (value) => {
    setState(prev => ({
      ...prev,
      medications: prev.medications.includes(value)
        ? prev.medications.filter(x => x !== value)
        : [...prev.medications, value]
    }))
  }

  const toggleTestItem = (value) => {
    setState(prev => ({
      ...prev,
      testItems: prev.testItems.includes(value)
        ? prev.testItems.filter(x => x !== value)
        : [...prev.testItems, value]
    }))
  }

  const specialCount = [state.symptomCategoryStatus || {}, state.internalSymptomCategoryStatus || {}]
    .reduce((sum, s) => sum + Object.values(s).filter(v => v).length, 0)

  const hasAnySelection = state.selectedSymptoms.length > 0
    || state.selectedInternalSymptoms.length > 0
    || specialCount > 0

  const handleNext = () => {
    if (!hasAnySelection) return
    navigate('/consult/create/step3')
  }

  const handleBack = () => navigate('/consult/create/step1')

  const SymptomTags = ({ title, groups, selected, categoryStatus, onToggleSymptom, onSpecialNo, onSpecialUnknown }) => (
    <div className="bg-white rounded-xl p-4">
      <h3 className="text-sm font-medium text-gray-800 mb-3">{title}</h3>
      {groups.map(group => {
        const status = categoryStatus[group.category] || ''
        return (
          <div key={group.category} className="mb-3 last:mb-0">
            <div className="text-xs text-gray-400 mb-1.5">{group.category}</div>
            <div className="flex gap-1.5 overflow-x-auto whitespace-nowrap pb-1">
              <button
                onClick={(e) => { e.currentTarget.blur(); onSpecialNo(group.category) }}
                className={`px-3 py-1.5 rounded-lg text-xs border flex-shrink-0 transition-colors ${
                  status === 'no_symptom'
                    ? 'bg-green-500 text-white border-green-500'
                    : 'bg-white text-green-600 border-green-200 hover:bg-green-50'
                }`}
              >无症状</button>

              {group.symptoms.map(s => (
                <button
                  key={s.id}
                  onClick={(e) => { e.currentTarget.blur(); onToggleSymptom(s.id, group.category) }}
                  className={`px-3 py-1.5 rounded-lg text-xs border flex-shrink-0 transition-colors ${
                    selected.includes(s.id)
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
                  }`}
                >{s.name}</button>
              ))}

              <button
                onClick={(e) => { e.currentTarget.blur(); onSpecialUnknown(group.category) }}
                className={`px-3 py-1.5 rounded-lg text-xs border flex-shrink-0 transition-colors ${
                  status === 'unknown'
                    ? 'bg-yellow-500 text-white border-yellow-500'
                    : 'bg-white text-yellow-600 border-yellow-200 hover:bg-yellow-50'
                }`}
              >不清楚</button>
            </div>
          </div>
        )
      })}
    </div>
  )

  const handleExternalNo = (category) => toggleCategorySpecial(category, 'no_symptom', true)
  const handleExternalUnknown = (category) => toggleCategorySpecial(category, 'unknown', true)
  const handleInternalNo = (category) => toggleCategorySpecial(category, 'no_symptom', false)
  const handleInternalUnknown = (category) => toggleCategorySpecial(category, 'unknown', false)

  const PickerField = ({ label, value, list, onChange }) => (
    <div className="bg-white rounded-xl p-4">
      <div className="flex items-center justify-between mb-1">
        <label className="text-xs text-gray-500">{label}</label>
      </div>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className={`w-full border rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${
          value ? 'text-gray-800' : 'text-gray-400'
        }`}
      >
        <option value="">请选择{label}</option>
        {list.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  )

  return (
    <div className="px-4 pt-4 space-y-3 pb-24">
      <SymptomTags
        title="外部症状（多选）"
        groups={externalSymptoms}
        selected={state.selectedSymptoms}
        categoryStatus={state.symptomCategoryStatus}
        onToggleSymptom={toggleSymptom}
        onSpecialNo={handleExternalNo}
        onSpecialUnknown={handleExternalUnknown}
      />

      <SymptomTags
        title="内部症状（多选）"
        groups={internalSymptoms}
        selected={state.selectedInternalSymptoms}
        categoryStatus={state.internalSymptomCategoryStatus}
        onToggleSymptom={toggleInternalSymptom}
        onSpecialNo={handleInternalNo}
        onSpecialUnknown={handleInternalUnknown}
      />

      <div className="bg-white rounded-xl p-4 space-y-3">
        <h3 className="text-sm font-medium text-gray-800">死亡情况</h3>
        <div>
          <label className="block text-xs text-gray-500 mb-1">发病时间</label>
          <input
            type="date"
            value={state.deathDate}
            onChange={e => setState(prev => ({ ...prev, deathDate: e.target.value }))}
            className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            min="2020-01-01" max="2030-12-31"
          />
        </div>
        <PickerField label="死亡趋势" value={state.deathTrend} list={options.deathTrend}
          onChange={v => setState(prev => ({ ...prev, deathTrend: v }))} />
        <PickerField label="日死亡率" value={state.dailyMortality} list={options.dailyMortality}
          onChange={v => setState(prev => ({ ...prev, dailyMortality: v }))} />
        <PickerField label="累计死亡率" value={state.cumulativeMortality} list={options.cumulativeMortality}
          onChange={v => setState(prev => ({ ...prev, cumulativeMortality: v }))} />
        <PickerField label="发病周期" value={state.outbreakCycle} list={options.outbreakCycle}
          onChange={v => setState(prev => ({ ...prev, outbreakCycle: v }))} />
      </div>

      <div className="bg-white rounded-xl p-4">
        <h3 className="text-sm font-medium text-gray-800 mb-3">用药历史</h3>
        <label className="block text-xs text-gray-500 mb-1.5">近期用药（多选）</label>
        <div className="flex flex-wrap gap-1.5">
          {options.medication.map(m => (
            <button
              key={m.value}
              onClick={() => toggleMedication(m.value)}
              className={`px-3 py-1.5 rounded-lg text-xs border transition-colors ${
                state.medications.includes(m.value)
                  ? 'bg-orange-500 text-white border-orange-500'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-orange-300'
              }`}
            >{m.label}</button>
          ))}
        </div>
        {state.medications.includes('other') && (
          <div className="mt-3">
            <label className="block text-xs text-gray-500 mb-1">请填写其他药物名称</label>
            <input
              type="text" value={state.otherMedication}
              onChange={e => setState(prev => ({ ...prev, otherMedication: e.target.value }))}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="请输入其他药物名称"
            />
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl p-4 space-y-3">
        <h3 className="text-sm font-medium text-gray-800">检测记录</h3>
        <div>
          <label className="block text-xs text-gray-500 mb-1">是否做过检测</label>
          <div className="flex gap-4 mt-1">
            <label className="flex items-center gap-1.5 text-sm">
              <input type="radio" name="hasTested" checked={state.hasTested === 'yes'}
                onChange={() => setState(prev => ({ ...prev, hasTested: 'yes' }))} />
              是
            </label>
            <label className="flex items-center gap-1.5 text-sm">
              <input type="radio" name="hasTested" checked={state.hasTested === 'no'}
                onChange={() => setState(prev => ({ ...prev, hasTested: 'no', testItems: [] }))} />
              否
            </label>
          </div>
        </div>
        {state.hasTested === 'yes' && (
          <div>
            <label className="block text-xs text-gray-500 mb-1.5">检测项目（多选）</label>
            <div className="flex flex-wrap gap-1.5">
              {options.testItems.map(t => (
                <button
                  key={t.value}
                  onClick={() => toggleTestItem(t.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs border transition-colors ${
                    state.testItems.includes(t.value)
                      ? 'bg-purple-600 text-white border-purple-600'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-purple-300'
                  }`}
                >{t.label}</button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t flex gap-3">
        <button onClick={handleBack}
          className="flex-1 py-3 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50 transition-colors"
        >上一步</button>
        <button onClick={handleNext} disabled={!hasAnySelection}
          className="flex-1 py-3 bg-blue-600 text-white rounded-xl text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-blue-700 transition-colors"
        >下一步：水质+上传</button>
      </div>
    </div>
  )
}
