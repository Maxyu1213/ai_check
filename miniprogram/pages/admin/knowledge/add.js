const cloud = require('../../../utils/cloud')

Page({
  data: {
    formData: {
      name: '',
      fullName: '',
      category: 'other',
      hazardLevel: 'medium',
      symptoms: '',
      recommendations: '',
      ctRules: {
        positive: '',
        suspicious: '',
        negative: ''
      }
    },
    categoryIndex: 3,
    hazardIndex: 1,
    submitting: false
  },

  onNameInput(e) {
    this.setData({ 'formData.name': e.detail.value })
  },

  onFullNameInput(e) {
    this.setData({ 'formData.fullName': e.detail.value })
  },

  onCategoryChange(e) {
    const index = e.detail.value
    this.setData({
      categoryIndex: index,
      'formData.category': ['virus', 'bacteria', 'parasite', 'other'][index]
    })
  },

  onHazardChange(e) {
    const index = e.detail.value
    this.setData({
      hazardIndex: index,
      'formData.hazardLevel': ['high', 'medium', 'low'][index]
    })
  },

  onSymptomsInput(e) {
    this.setData({ 'formData.symptoms': e.detail.value })
  },

  onRecommendationsInput(e) {
    this.setData({ 'formData.recommendations': e.detail.value })
  },

  onCtPositiveInput(e) {
    this.setData({ 'formData.ctRules.positive': e.detail.value })
  },

  onCtSuspiciousInput(e) {
    this.setData({ 'formData.ctRules.suspicious': e.detail.value })
  },

  onCtNegativeInput(e) {
    this.setData({ 'formData.ctRules.negative': e.detail.value })
  },

  async handleSubmit() {
    if (this.data.submitting) return

    const { formData } = this.data

    if (!formData.name) {
      wx.showToast({ title: '请输入疫病代号', icon: 'none' })
      return
    }
    if (!formData.fullName) {
      wx.showToast({ title: '请输入完整名称', icon: 'none' })
      return
    }

    this.setData({ submitting: true })

    try {
      const symptoms = formData.symptoms.split('\n').filter(s => s.trim())
      const recommendations = formData.recommendations.split('\n').filter(r => r.trim())

      await cloud.createKnowledge({
        name: formData.name,
        fullName: formData.fullName,
        category: formData.category,
        hazardLevel: formData.hazardLevel,
        symptoms,
        recommendations,
        ctRules: formData.ctRules,
        source: 'manual',
        status: 'approved'
      })

      wx.showToast({ title: '添加成功', icon: 'success' })
      setTimeout(() => wx.navigateBack(), 1000)
    } catch (err) {
      console.error('添加失败:', err)
      wx.showToast({ title: '添加失败', icon: 'none' })
    } finally {
      this.setData({ submitting: false })
    }
  }
})
