import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import species from '../../data/species'
import options from '../../data/options'

const FORM_KEY = 'consultFormStep1'

const validatePhone = (val) => {
  if (!val || val === '0') return ''
  const digits = val.replace(/\D/g, '')
  if (digits.length === 11 && digits[0] === '1') return ''
  if (/^0\d{2,3}-?\d{7,8}$/.test(val)) return ''
  return '该项为非必填但格式错误'
}

export default function CreateStep1() {
  const navigate = useNavigate()
  const [form, setForm] = useState(() => {
    const saved = sessionStorage.getItem(FORM_KEY)
    if (saved) return JSON.parse(saved)
    return {
      speciesType: 'shrimp',
      species: species.shrimp.species[0]?.value || '',
      farmingMode: '',
      area: '',
      stage: '',
      density: '',
      customerName: '',
      phoneNumber: '0'
    }
  })
  const [nameError, setNameError] = useState('')
  const [phoneError, setPhoneError] = useState('')

  const currentSpeciesList = species[form.speciesType]?.species || []

  useEffect(() => {
    sessionStorage.setItem(FORM_KEY, JSON.stringify(form))
  }, [form])

  const update = (key, value) => setForm(prev => ({ ...prev, [key]: value }))

  const handleTypeSwitch = (type) => {
    const list = species[type]?.species || []
    update('speciesType', type)
    update('species', list[0]?.value || '')
  }

  const handleNext = () => {
    let valid = true

    if (!form.customerName.trim()) {
      setNameError('客户名字为必填项')
      valid = false
    } else {
      setNameError('')
    }

    const phoneVal = form.phoneNumber
    if (!phoneVal || phoneVal === '0') {
      update('phoneNumber', '0')
      setPhoneError('')
    } else {
      const err = validatePhone(phoneVal)
      if (err) {
        setPhoneError(err)
        valid = false
      } else {
        setPhoneError('')
      }
    }

    if (!form.species || !form.farmingMode || !form.area || !form.stage || !form.density) {
      return
    }

    if (!valid) return
    navigate('/consult/create/step2')
  }

  const handlePhoneInput = (val) => {
    update('phoneNumber', val)
    if (val && val !== '0') {
      setPhoneError(validatePhone(val))
    } else {
      setPhoneError('')
    }
  }

  return (
    <div className="px-4 pt-4 space-y-4">
      <div className="bg-white rounded-xl p-4 space-y-4">
        <h2 className="text-sm font-medium text-gray-800">养殖品种</h2>
        <div className="flex gap-2">
          {['shrimp', 'fish'].map(type => (
            <button
              key={type}
              onClick={() => handleTypeSwitch(type)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${
                form.speciesType === type
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-600 border-gray-200'
              }`}
            >{type === 'shrimp' ? '虾类' : '鱼类'}</button>
          ))}
        </div>
        <select
          value={form.species}
          onChange={e => update('species', e.target.value)}
          className="w-full border rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {currentSpeciesList.map(s => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-xl p-4 space-y-4">
        <h2 className="text-sm font-medium text-gray-800">客户信息</h2>
        <div>
          <label className="block text-xs text-gray-500 mb-1">
            客户名字 <span className="text-red-500">*</span>
          </label>
          <input
            type="text" value={form.customerName}
            onChange={e => { update('customerName', e.target.value); setNameError('') }}
            className={`w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              nameError ? 'border-red-400' : ''
            }`}
            placeholder="请输入客户姓名"
          />
          {nameError && <div className="text-xs text-red-500 mt-1">{nameError}</div>}
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">电话号码（选填）</label>
          <input
            type="tel" value={form.phoneNumber === '0' ? '' : form.phoneNumber}
            onChange={e => handlePhoneInput(e.target.value)}
            className={`w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              phoneError ? 'border-red-400' : ''
            }`}
            placeholder="请输入11位手机号或座机号（含区号）"
          />
          {phoneError && <div className="text-xs text-red-500 mt-1">{phoneError}</div>}
        </div>
      </div>

      <div className="bg-white rounded-xl p-4 space-y-4">
        <h2 className="text-sm font-medium text-gray-800">养殖信息</h2>
        {[
          { label: '养殖模式', key: 'farmingMode', list: options.farmingMode },
          { label: '养殖面积', key: 'area', list: options.area },
          { label: '养殖阶段', key: 'stage', list: options.stage },
          { label: '存塘密度', key: 'density', list: options.density },
        ].map(field => (
          <div key={field.key}>
            <label className="block text-xs text-gray-500 mb-1">{field.label}</label>
            <select
              value={form[field.key]}
              onChange={e => update(field.key, e.target.value)}
              className={`w-full border rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                form[field.key] ? 'text-gray-800' : 'text-gray-400'
              }`}
            >
              <option value="">请选择{field.label}</option>
              {field.list.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t">
        <button
          onClick={handleNext}
          disabled={!form.species || !form.farmingMode || !form.area || !form.stage || !form.density || !form.customerName.trim()}
          className="w-full py-3 bg-blue-600 text-white rounded-xl text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-blue-700 transition-colors"
        >下一步：选择症状</button>
      </div>
    </div>
  )
}
