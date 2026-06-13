const cloud = require('../../../utils/cloud')
const format = require('../../../utils/format')
const options = require('../../../data/options')

Page({
  data: {
    list: [],
    loading: false,
    page: 1,
    hasMore: true,
    searchValue: '',
    categoryFilter: 'all',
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
      const res = await cloud.getKnowledgeList({
        page: this.data.page,
        pageSize: 10,
        category: this.data.categoryFilter === 'all' ? '' : this.data.categoryFilter,
        search: this.data.searchValue
      })

      const newList = this.data.page === 1 ? res.list : [...this.data.list, ...res.list]

      this.setData({
        list: newList,
        total: res.total || 0,
        hasMore: newList.length < (res.total || 0)
      })
    } catch (err) {
      console.error('加载知识库失败:', err)
    } finally {
      this.setData({ loading: false })
    }
  },

  onSearchInput(e) {
    this.setData({ searchValue: e.detail.value })
  },

  onSearchConfirm() {
    this.setData({ page: 1, list: [], hasMore: true })
    this.loadList()
  },

  onCategoryFilter(e) {
    const category = e.currentTarget.dataset.category
    this.setData({ categoryFilter: category, page: 1, list: [], hasMore: true })
    this.loadList()
  },

  navigateToEdit(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/admin/knowledge/edit?id=${id}` })
  },

  navigateToAdd() {
    wx.navigateTo({ url: '/pages/admin/knowledge/add' })
  },

  getHazardClass(level) {
    const map = { high: 'tag-red', medium: 'tag-yellow', low: 'tag-green' }
    return map[level] || 'tag-blue'
  },

  getStatusText(status) {
    const map = { approved: '已批准', pending: '待审核', rejected: '已拒绝' }
    return map[status] || status
  },

  getStatusClass(status) {
    const map = { approved: 'tag-green', pending: 'tag-yellow', rejected: 'tag-red' }
    return map[status] || 'tag-blue'
  }
})
