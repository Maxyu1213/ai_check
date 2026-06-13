const request = require('../../../utils/request')
const config = require('../../../config/api')
const format = require('../../../utils/format')
const options = require('../../../data/options')

Page({
  data: {
    id: '',
    detail: null,
    loading: true,
    diseaseIndex: -1,
    severityIndex: -1,
    advice: '',
    saveToKnowledge: true,
    diseases: [
      { value: 'EHP', label: 'EHP（虾肠胞虫）' },
      { value: 'WSSV', label: 'WSSV（白斑综合征病毒）' },
      { value: 'DIV1', label: 'DIV1（虹彩病毒）' },
      { value: 'HLV', label: 'HLV（高致病性弧菌）' },
      { value: 'hijun', label: '弧菌感染' },
      { value: 'shuimei', label: '水霉病' },
      { value: 'baidian', label: '小瓜虫病（白点病）' },
      { value: 'other', label: '其他' }
    ]
  },

  onLoad(options) {
    this.setData({ id: options.id })
    this.loadDetail()
  },

  async loadDetail() {
    try {
      const res = await request.get(config.admin.consultDetail(this.data.id))
      const detail = res.data

      detail.formattedTime = format.formatDate(detail.createdAt)
      detail.statusText = format.formatStatus(detail.status)

      this.setData({ detail, loading: false })
    } catch (err) {
      console.error('加载详情失败:', err)
      this.setData({ loading: false })
      wx.showToast({ title: '加载失败', icon: 'none' })
    }
  },

  onDiseaseChange(e) {
    const index = e.detail.value
    this.setData({ diseaseIndex: index })
  },

  onSeverityChange(e) {
    const index = e.detail.value
    this.setData({ severityIndex: index })
  },

  onAdviceInput(e) {
    this.setData({ advice: e.detail.value })
  },

  onSaveToKnowledgeChange(e) {
    this.setData({ saveToKnowledge: e.detail.value })
  },

  previewImage(e) {
    const url = e.currentTarget.dataset.url
    wx.previewImage({ current: url, urls: this.data.detail.images || [] })
  },

  async submitDiagnosis() {
    const { diseaseIndex, severityIndex, advice, saveToKnowledge } = this.data

    if (diseaseIndex < 0) {
      wx.showToast({ title: '请选择确诊疫病', icon: 'none' })
      return
    }
    if (severityIndex < 0) {
      wx.showToast({ title: '请选择风险等级', icon: 'none' })
      return
    }
    if (!advice) {
      wx.showToast({ title: '请输入处置建议', icon: 'none' })
      return
    }

    try {
      await request.post(config.admin.diagnosisCreate, {
        consultId: this.data.id,
        disease: this.data.diseases[diseaseIndex].value,
        diseaseName: this.data.diseases[diseaseIndex].label,
        severity: options.severity[severityIndex].value,
        advice,
        saveToKnowledge
      })

      wx.showToast({ title: '提交成功', icon: 'success' })

      setTimeout(() => {
        wx.navigateBack()
      }, 1000)
    } catch (err) {
      console.error('提交诊断失败:', err)
      wx.showToast({ title: '提交失败，请重试', icon: 'none' })
    }
  }
})
