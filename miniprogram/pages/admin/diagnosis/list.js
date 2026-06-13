const request = require('../../../utils/request')
const config = require('../../../utils/request')
const format = require('../../../utils/format')
const options = require('../../../data/options')

Page({
  data: {
    list: [],
    loading: false,
    page: 1,
    hasMore: true,
    statusFilter: 'pending',
    total: 0
  },

  onLoad() {
    this.loadList()
  },

  onPullDownRefresh() {
    this.setData({ page: 1, list: [], hasMore: true })
    this.loadList()
    wx.stopPullDownRefresh()
  },

  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.setData({ page: this.data.page + 1 })
      this.loadList()
    }
  },

  async loadList() {
    if (this.data.loading) return
    this.setData({ loading: true })

    try {
      const res = await request.get(config.admin.pendingList, {
        page: this.data.page,
        pageSize: 10,
        status: this.data.statusFilter
      })

      const newList = this.data.page === 1 ? res.list : [...this.data.list, ...res.list]

      this.setData({
        list: newList,
        total: res.total || 0,
        hasMore: newList.length < (res.total || 0)
      })
    } catch (err) {
      console.error('加载待诊断列表失败:', err)
    } finally {
      this.setData({ loading: false })
    }
  },

  onStatusFilter(e) {
    const status = e.currentTarget.dataset.status
    this.setData({ statusFilter: status, page: 1, list: [], hasMore: true })
    this.loadList()
  },

  navigateToInput(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/admin/diagnosis/input?id=${id}` })
  },

  getStatusClass(status) {
    const map = {
      pending: 'tag-yellow',
      diagnosed: 'tag-blue',
      stored: 'tag-green'
    }
    return map[status] || 'tag-blue'
  }
})
