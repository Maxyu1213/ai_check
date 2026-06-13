const cloud = require('../../../utils/cloud')
const options = require('../../../data/options')

Page({
  data: {
    id: '',
    loading: true,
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
    categoryIndex: -1,
    hazardIndex: -1
  },

  onLoad(options) {
    this.setData({ id: options.id })
    this.loadDetail()
  },

  async loadDetail() {
    try {
      const res = await cloud.getKnowledgeDetail(this.data.id)
      const detail = res.data

      this.setData({
        loading: false,
        formData: {
          name: detail.name || '',
          fullName: detail.fullName || '',
          category: detail.category || 'other',
          hazardLevel: detail.hazardLevel || 'medium',
          symptoms: (detail.symptoms || []).join('\n'),
          recommendations: (detail.recommendations || []).join('\n'),
          ctRules: detail.ctRules || { positive: '', suspicious: '', negative: '' }
        },
        categoryIndex: ['virus', 'bacteria', 'parasite', 'other'].indexOf(detail.category),
        hazardIndex: ['high', 'medium', 'low'].indexOf(detail.hazardLevel)
      })
    } catch (err) {
      console.error('加载知识详情失败:', err)
      this.setData({ loading: false })
      wx.showToast({ title: '加载失败', icon: 'none' })
    }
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
    const { formData } = this.data

    if (!formData.name) {
      wx.showToast({ title: '请输入疫病代号', icon: 'none' })
      return
    }

    try {
      const symptoms = formData.symptoms.split('\n').filter(s => s.trim())
      const recommendations = formData.recommendations.split('\n').filter(r => r.trim())

      await cloud.updateKnowledge({
        knowledgeId: this.data.id,
        data: {
          name: formData.name,
          fullName: formData.fullName,
          category: formData.category,
          hazardLevel: formData.hazardLevel,
          symptoms,
          recommendations,
          ctRules: formData.ctRules
        }
      })

      wx.showToast({ title: '保存成功', icon: 'success' })
      setTimeout(() => wx.navigateBack(), 1000)
    } catch (err) {
      console.error('保存失败:', err)
      wx.showToast({ title: '保存失败', icon: 'none' })
    }
  }
})
