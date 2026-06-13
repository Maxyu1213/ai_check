const speciesData = require('../../data/species')
const options = require('../../data/options')

const app = getApp()

Page({
  data: {
    speciesData: speciesData,
    options: options,
    currentType: 'shrimp',
    currentSpeciesIndex: 0,
    speciesList: speciesData.shrimp.species,
    formData: {
      speciesType: 'shrimp',
      species: '',
      farmingMode: '',
      area: '',
      stage: '',
      density: ''
    },
    modeIndex: -1,
    areaIndex: -1,
    stageIndex: -1,
    densityIndex: -1
  },

  onLoad() {},

  onShow() {
    const formData = wx.getStorageSync('consultFormData')
    if (formData && formData.step1) {
      const data = formData.step1
      const type = data.speciesType
      const speciesList = speciesData[type].species
      const speciesIndex = speciesList.findIndex(s => s.value === data.species)

      this.setData({
        currentType: type,
        speciesList: speciesList,
        'formData': data,
        'currentSpeciesIndex': speciesIndex >= 0 ? speciesIndex : 0,
        'modeIndex': options.farmingMode.findIndex(m => m.value === data.farmingMode),
        'areaIndex': options.area.findIndex(a => a.value === data.area),
        'stageIndex': options.stage.findIndex(s => s.value === data.stage),
        'densityIndex': options.density.findIndex(d => d.value === data.density)
      })
    }
  },

  switchType(e) {
    const type = e.currentTarget.dataset.type
    const speciesList = speciesData[type].species
    this.setData({
      currentType: type,
      speciesList: speciesList,
      currentSpeciesIndex: 0,
      'formData.speciesType': type,
      'formData.species': speciesList[0].value
    })
  },

  onSpeciesChange(e) {
    const index = e.detail.value
    this.setData({
      currentSpeciesIndex: index,
      'formData.species': this.data.speciesList[index].value
    })
  },

  onModeChange(e) {
    const index = e.detail.value
    this.setData({
      modeIndex: index,
      'formData.farmingMode': this.data.options.farmingMode[index].value
    })
  },

  onAreaChange(e) {
    const index = e.detail.value
    this.setData({
      areaIndex: index,
      'formData.area': this.data.options.area[index].value
    })
  },

  onStageChange(e) {
    const index = e.detail.value
    this.setData({
      stageIndex: index,
      'formData.stage': this.data.options.stage[index].value
    })
  },

  onDensityChange(e) {
    const index = e.detail.value
    this.setData({
      densityIndex: index,
      'formData.density': this.data.options.density[index].value
    })
  },

  nextStep() {
    const { formData } = this.data

    if (!formData.species) {
      wx.showToast({ title: '请选择养殖品种', icon: 'none' })
      return
    }
    if (!formData.farmingMode) {
      wx.showToast({ title: '请选择养殖模式', icon: 'none' })
      return
    }
    if (!formData.area) {
      wx.showToast({ title: '请选择养殖面积', icon: 'none' })
      return
    }
    if (!formData.stage) {
      wx.showToast({ title: '请选择养殖阶段', icon: 'none' })
      return
    }
    if (!formData.density) {
      wx.showToast({ title: '请选择存塘密度', icon: 'none' })
      return
    }

    let formDataStorage = wx.getStorageSync('consultFormData') || {}
    formDataStorage.step1 = formData
    wx.setStorageSync('consultFormData', formDataStorage)

    wx.navigateTo({ url: '/pages/consult/create-step2' })
  }
})
