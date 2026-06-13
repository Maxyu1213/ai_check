const options = require('../../data/options')
const request = require('../../utils/request')
const config = require('../../config/api')

Page({
  data: {
    options: options,
    waterTemp: '',
    phIndex: -1,
    dissolvedOxygenIndex: -1,
    reportFile: null,
    reportFileName: '',
    sampleImages: [],
    pondImages: [],
    otherFiles: [],
    submitting: false
  },

  onLoad() {},

  onShow() {
    const formData = wx.getStorageSync('consultFormData')
    if (formData && formData.step3) {
      const data = formData.step3
      this.setData({
        waterTemp: data.waterTemp || '',
        phIndex: options.ph.findIndex(p => p.value === data.ph),
        dissolvedOxygenIndex: options.dissolvedOxygen.findIndex(d => d.value === data.dissolvedOxygen),
        reportFile: data.reportFile || null,
        reportFileName: data.reportFileName || '',
        sampleImages: data.sampleImages || [],
        pondImages: data.pondImages || []
      })
    }
  },

  onWaterTempInput(e) {
    this.setData({ waterTemp: e.detail.value })
  },

  onPhChange(e) {
    const index = e.detail.value
    this.setData({ phIndex: index })
  },

  onDissolvedOxygenChange(e) {
    const index = e.detail.value
    this.setData({ dissolvedOxygenIndex: index })
  },

  chooseReportFile() {
    wx.chooseMessageFile({
      count: 1,
      type: 'file',
      extension: ['pdf'],
      success: (res) => {
        const file = res.tempFiles[0]
        if (file.size > 20 * 1024 * 1024) {
          wx.showToast({ title: '文件不能超过20MB', icon: 'none' })
          return
        }
        this.setData({
          reportFile: file.path,
          reportFileName: file.name
        })
      }
    })
  },

  removeReportFile() {
    this.setData({
      reportFile: null,
      reportFileName: ''
    })
  },

  chooseSampleImages() {
    const remaining = 9 - this.data.sampleImages.length
    if (remaining <= 0) {
      wx.showToast({ title: '最多上传9张', icon: 'none' })
      return
    }
    wx.chooseImage({
      count: remaining,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const images = [...this.data.sampleImages, ...res.tempFilePaths]
        this.setData({ sampleImages: images })
      }
    })
  },

  removeSampleImage(e) {
    const index = e.currentTarget.dataset.index
    const images = [...this.data.sampleImages]
    images.splice(index, 1)
    this.setData({ sampleImages: images })
  },

  choosePondImages() {
    const remaining = 9 - this.data.pondImages.length
    if (remaining <= 0) {
      wx.showToast({ title: '最多上传9张', icon: 'none' })
      return
    }
    wx.chooseImage({
      count: remaining,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const images = [...this.data.pondImages, ...res.tempFilePaths]
        this.setData({ pondImages: images })
      }
    })
  },

  removePondImage(e) {
    const index = e.currentTarget.dataset.index
    const images = [...this.data.pondImages]
    images.splice(index, 1)
    this.setData({ pondImages: images })
  },

  previewImage(e) {
    const url = e.currentTarget.dataset.url
    const current = e.currentTarget.dataset.current
    wx.previewImage({
      current,
      urls: current
    })
  },

  prevStep() {
    wx.navigateBack()
  },

  async submitConsult() {
    if (this.data.submitting) return

    const { waterTemp, phIndex, dissolvedOxygenIndex, reportFile, sampleImages, pondImages } = this.data

    if (!waterTemp) {
      wx.showToast({ title: '请输入水温', icon: 'none' })
      return
    }
    if (phIndex < 0) {
      wx.showToast({ title: '请选择pH值', icon: 'none' })
      return
    }
    if (dissolvedOxygenIndex < 0) {
      wx.showToast({ title: '请选择溶氧量', icon: 'none' })
      return
    }

    if (!reportFile && sampleImages.length === 0 && pondImages.length === 0) {
      wx.showToast({ title: '请至少上传一份资料', icon: 'none' })
      return
    }

    this.setData({ submitting: true })

    try {
      const formData = wx.getStorageSync('consultFormData')
      const step1 = formData.step1
      const step2 = formData.step2

      const consultData = {
        speciesType: step1.speciesType,
        species: step1.species,
        farmingMode: step1.farmingMode,
        area: step1.area,
        stage: step1.stage,
        density: step1.density,
        symptoms: step2.selectedSymptoms,
        internalSymptoms: step2.selectedInternalSymptoms,
        symptomLabels: step2.symptomLabels,
        internalSymptomLabels: step2.internalSymptomLabels,
        deathDate: step2.deathDate,
        deathTrend: step2.deathTrend,
        dailyMortality: step2.dailyMortality,
        cumulativeMortality: step2.cumulativeMortality,
        medications: step2.selectedMedications,
        hasTested: step2.hasTested,
        testItems: step2.selectedTestItems,
        waterTemp: parseFloat(waterTemp),
        ph: this.data.options.ph[phIndex].value,
        dissolvedOxygen: this.data.options.dissolvedOxygen[dissolvedOxygenIndex].value
      }

      const res = await request.post(config.consult.create, consultData)

      const consultId = res.id

      if (reportFile) {
        try {
          await request.uploadFile(reportFile, 'file')
        } catch (err) {
          console.error('上传报告失败:', err)
        }
      }

      for (let i = 0; i < sampleImages.length; i++) {
        try {
          await request.uploadFile(sampleImages[i], 'photo')
        } catch (err) {
          console.error('上传样品照片失败:', err)
        }
      }

      for (let i = 0; i < pondImages.length; i++) {
        try {
          await request.uploadFile(pondImages[i], 'photo')
        } catch (err) {
          console.error('上传池塘照片失败:', err)
        }
      }

      wx.removeStorageSync('consultFormData')

      wx.showToast({ title: '提交成功', icon: 'success' })

      setTimeout(() => {
        wx.switchTab({ url: '/pages/consult/list' })
      }, 1000)
    } catch (err) {
      console.error('提交失败:', err)
      wx.showToast({ title: '提交失败，请重试', icon: 'none' })
    } finally {
      this.setData({ submitting: false })
    }
  }
})
