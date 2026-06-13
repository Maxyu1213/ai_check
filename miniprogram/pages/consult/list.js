const request = require('../../utils/request')
const config = require('../../config/api')
const format = require('../../utils/format')
const options = require('../../data/options')

Page({
  data: {
    list: [],
    loading: false,
    page: 1,
    hasMore: true,
    statusFilter: 'all',
    total: 0
  },

  onLoad() {
    this.loadList()
  },

  onShow() {
    if (this.data.page === 1) {
      this.loadList()
    }
  },

  onPullDownRefresh() {
    this.setData({ page: 1, list: [], hasMore: true })
    this.loadList()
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
      const res = await request.get(config.consult.list, {
        page: this.data.page,
        pageSize: 10,
        status: this.data.statusFilter === 'all' ? '' : this.data.statusFilter
      })

      const newList = this.data.page === 1 ? res.list : [...this.data.list, ...res.list]

      this.setData({
        list: newList,
        total: res.total || 0,
        hasMore: newList.length < (res.total || 0)
      })
    } catch (err) {
      console.error('加载列表失败:', err)
      wx.showToast({ title: '加载失败', icon: 'none' })
    } finally {
      this.setData({ loading: false })
      wx.stopPullDownRefresh()
    }
  },

  onStatusFilter(e) {
    const status = e.currentTarget.dataset.status
    this.setData({ statusFilter: status, page: 1, list: [], hasMore: true })
    this.loadList()
  },

  navigateToDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/consult/detail?id=${id}` })
  },

  navigateToCreate() {
    wx.navigateTo({ url: '/pages/consult/create-step1' })
  },

  getStatusClass(status) {
    const classMap = {
      pending: 'tag-yellow',
      analyzing: 'tag-blue',
      completed: 'tag-green',
      failed: 'tag-red',
      stored: 'tag-blue'
    }
    return classMap[status] || 'tag-blue'
  }
})
