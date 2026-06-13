const request = require('../../utils/request')
const config = require('../../config/api')
const format = require('../../utils/format')

Page({
  data: {
    id: '',
    detail: null,
    loading: true
  },

  onLoad(options) {
    this.setData({ id: options.id })
    this.loadDetail()
  },

  async loadDetail() {
    try {
      const res = await request.get(config.consult.detail(this.data.id))
      const detail = res.data

      detail.formattedTime = format.formatDate(detail.createdAt)
      detail.statusText = format.formatStatus(detail.status)
      detail.severityText = detail.severity ? format.formatSeverity(detail.severity) : ''

      this.setData({ detail, loading: false })
    } catch (err) {
      console.error('加载详情失败:', err)
      this.setData({ loading: false })
      wx.showToast({ title: '加载失败', icon: 'none' })
    }
  },

  onPullDownRefresh() {
    this.loadDetail()
    wx.stopPullDownRefresh()
  },

  previewImage(e) {
    const url = e.currentTarget.dataset.url
    wx.previewImage({ current: url, urls: this.data.detail.images || [] })
  }
})
