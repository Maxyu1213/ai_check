const shrimpSymptoms = require('../../data/shrimp-symptoms')
const fishSymptoms = require('../../data/fish-symptoms')
const options = require('../../data/options')
const speciesData = require('../../data/species')

Page({
  data: {
    shrimpSymptoms: shrimpSymptoms,
    fishSymptoms: fishSymptoms,
    options: options,
    isShrimp: true,
    selectedSymptoms: [],
    selectedInternalSymptoms: [],
    deathDate: '',
    deathTrendIndex: -1,
    dailyMortalityIndex: -1,
    cumulativeMortalityIndex: -1,
    outbreakCycleIndex: -1,
    selectedMedications: [],
    hasTested: '',
    selectedTestItems: [],
    showTestItems: false
  },

  onLoad() {
    const formData = wx.getStorageSync('consultFormData')
    if (formData && formData.step1) {
      const isShrimp = formData.step1.speciesType === 'shrimp'
      this.setData({ isShrimp })
    }
  },

  onShow() {
    const formData = wx.getStorageSync('consultFormData')
    if (formData && formData.step2) {
      const data = formData.step2
      const selectedSymptoms = data.selectedSymptoms || []
      const selectedInternalSymptoms = data.selectedInternalSymptoms || []
      const selectedMedications = data.selectedMedications || []
      const selectedTestItems = data.selectedTestItems || []

      // 恢复症状选中状态
      this.restoreSymptomStates(selectedSymptoms, selectedInternalSymptoms)

      this.setData({
        selectedSymptoms,
        selectedInternalSymptoms,
        deathDate: data.deathDate || '',
        deathTrendIndex: options.deathTrend.findIndex(t => t.value === data.deathTrend),
        dailyMortalityIndex: options.dailyMortality.findIndex(m => m.value === data.dailyMortality),
        cumulativeMortalityIndex: options.cumulativeMortality.findIndex(m => m.value === data.cumulativeMortality),
        outbreakCycleIndex: options.outbreakCycle.findIndex(c => c.value === data.outbreakCycle),
        selectedMedications,
        hasTested: data.hasTested || '',
        selectedTestItems,
        showTestItems: data.hasTested === 'yes'
      })
    }
  },

  restoreSymptomStates(externalIds, internalIds) {
    // 恢复外部症状选中状态
    const externalData = this.data.isShrimp ? this.data.shrimpSymptoms.external : this.data.fishSymptoms.external
    externalData.forEach(group => {
      group.symptoms.forEach(s => {
        s.selected = externalIds.includes(s.id)
      })
    })

    // 恢复内部症状选中状态
    const internalData = this.data.isShrimp ? this.data.shrimpSymptoms.internal : this.data.fishSymptoms.internal
    internalData.forEach(group => {
      group.symptoms.forEach(s => {
        s.selected = internalIds.includes(s.id)
      })
    })

    // 更新数据
    if (this.data.isShrimp) {
      this.setData({
        'shrimpSymptoms.external': externalData,
        'shrimpSymptoms.internal': internalData
      })
    } else {
      this.setData({
        'fishSymptoms.external': externalData,
        'fishSymptoms.internal': internalData
      })
    }
  },

  toggleSymptom(e) {
    const id = e.currentTarget.dataset.id
    const symptoms = this.data.isShrimp 
      ? this.data.shrimpSymptoms.external 
      : this.data.fishSymptoms.external
    
    // 找到对应的分类并切换选中状态
    let targetGroup = null
    for (let group of symptoms) {
      const found = group.symptoms.some(s => s.id === id)
      if (found) {
        targetGroup = group
        break
      }
    }
    
    if (targetGroup) {
      for (let s of targetGroup.symptoms) {
        if (s.id === id) {
          s.selected = !s.selected
          break
        }
      }
    }
    
    // 重新计算选中的症状ID列表
    const selected = []
    symptoms.forEach(group => {
      group.symptoms.forEach(s => {
        if (s.selected) selected.push(s.id)
      })
    })
    
    // 更新数据
    if (this.data.isShrimp) {
      this.setData({ 
        selectedSymptoms: selected,
        'shrimpSymptoms.external': symptoms
      })
    } else {
      this.setData({ 
        selectedSymptoms: selected,
        'fishSymptoms.external': symptoms
      })
    }
  },

  toggleInternalSymptom(e) {
    const id = e.currentTarget.dataset.id
    const symptoms = this.data.isShrimp 
      ? this.data.shrimpSymptoms.internal 
      : this.data.fishSymptoms.internal
    
    // 找到对应的分类并切换选中状态
    let targetGroup = null
    for (let group of symptoms) {
      const found = group.symptoms.some(s => s.id === id)
      if (found) {
        targetGroup = group
        break
      }
    }
    
    if (targetGroup) {
      for (let s of targetGroup.symptoms) {
        if (s.id === id) {
          s.selected = !s.selected
          break
        }
      }
    }
    
    // 重新计算选中的症状ID列表
    const selected = []
    symptoms.forEach(group => {
      group.symptoms.forEach(s => {
        if (s.selected) selected.push(s.id)
      })
    })
    
    // 更新数据
    if (this.data.isShrimp) {
      this.setData({ 
        selectedInternalSymptoms: selected,
        'shrimpSymptoms.internal': symptoms
      })
    } else {
      this.setData({ 
        selectedInternalSymptoms: selected,
        'fishSymptoms.internal': symptoms
      })
    }
  },

  onDeathDateChange(e) {
    this.setData({ deathDate: e.detail.value })
  },

  onDeathTrendChange(e) {
    const index = e.detail.value
    this.setData({ deathTrendIndex: index })
  },

  onDailyMortalityChange(e) {
    const index = e.detail.value
    this.setData({ dailyMortalityIndex: index })
  },

  onCumulativeMortalityChange(e) {
    const index = e.detail.value
    this.setData({ cumulativeMortalityIndex: index })
  },

  onOutbreakCycleChange(e) {
    const index = e.detail.value
    this.setData({ outbreakCycleIndex: index })
  },

  toggleMedication(e) {
    const value = e.currentTarget.dataset.value
    const medications = [...this.data.selectedMedications]
    const index = medications.indexOf(value)
    if (index >= 0) {
      medications.splice(index, 1)
    } else {
      medications.push(value)
    }
    this.setData({ selectedMedications: medications })
  },

  onHasTestedChange(e) {
    const value = e.detail.value
    const hasTested = value === '0' ? 'yes' : 'no'
    this.setData({
      hasTested,
      showTestItems: hasTested === 'yes',
      selectedTestItems: hasTested === 'no' ? [] : this.data.selectedTestItems
    })
  },

  toggleTestItem(e) {
    const value = e.currentTarget.dataset.value
    const items = [...this.data.selectedTestItems]
    const index = items.indexOf(value)
    if (index >= 0) {
      items.splice(index, 1)
    } else {
      items.push(value)
    }
    this.setData({ selectedTestItems: items })
  },

  prevStep() {
    wx.navigateBack()
  },

  nextStep() {
    const { selectedSymptoms, selectedInternalSymptoms, deathTrendIndex, dailyMortalityIndex, cumulativeMortalityIndex } = this.data

    if (selectedSymptoms.length === 0 && selectedInternalSymptoms.length === 0) {
      wx.showToast({ title: '请至少选择一个症状', icon: 'none' })
      return
    }

    const symptomLabels = this.getSymptomLabels(selectedSymptoms, true)
    const internalLabels = this.getSymptomLabels(selectedInternalSymptoms, false)

    const step2Data = {
      selectedSymptoms,
      selectedInternalSymptoms,
      symptomLabels: symptomLabels.join(','),
      internalSymptomLabels: internalLabels.join(','),
      deathDate: this.data.deathDate,
      deathTrend: this.data.deathTrendIndex >= 0 ? this.data.options.deathTrend[this.data.deathTrendIndex].value : '',
      dailyMortality: this.data.dailyMortalityIndex >= 0 ? this.data.options.dailyMortality[this.data.dailyMortalityIndex].value : '',
      cumulativeMortality: this.data.cumulativeMortalityIndex >= 0 ? this.data.options.cumulativeMortality[this.data.cumulativeMortalityIndex].value : '',
      outbreakCycle: this.data.outbreakCycleIndex >= 0 ? this.data.options.outbreakCycle[this.data.outbreakCycleIndex].value : '',
      selectedMedications: this.data.selectedMedications,
      hasTested: this.data.hasTested,
      selectedTestItems: this.data.selectedTestItems
    }

    let formData = wx.getStorageSync('consultFormData') || {}
    formData.step2 = step2Data
    wx.setStorageSync('consultFormData', formData)

    wx.navigateTo({ url: '/pages/consult/create-step3' })
  },

  getSymptomLabels(ids, isExternal) {
    const symptoms = this.data.isShrimp
      ? (isExternal ? this.data.shrimpSymptoms.external : this.data.shrimpSymptoms.internal)
      : (isExternal ? this.data.fishSymptoms.external : this.data.fishSymptoms.internal)

    const labels = []
    symptoms.forEach(group => {
      group.symptoms.forEach(s => {
        if (ids.includes(s.id)) {
          labels.push(s.name)
        }
      })
    })
    return labels
  }
})
