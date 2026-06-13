const cloud = require('../../../utils/cloud')

Page({
  data: {
    list: [],
    loading: false,
    total: 0
  },

  onLoad() {
    this.loadList()
  },

  async loadList() {
    this.setData({ loading: true })

    try {
      const res = await cloud.getKnowledgeList({
        page: 1,
        pageSize: 100,
        status: 'pending'
      })

      this.setData({
        list: res.list || [],
        total: res.total || 0
      })
    } catch (err) {
      console.error('加载待审核列表失败:', err)
    } finally {
      this.setData({ loading: false })
    }
  },

  async handleAudit(e) {
    const { id, action } = e.currentTarget.dataset

    try {
      await cloud.auditKnowledge({ knowledgeId: id, action })
      wx.showToast({ title: action === 'approve' ? '审核通过' : '已拒绝', icon: 'success' })

      // 从列表中移除
      const list = this.data.list.filter(item => item._id !== id)
      this.setData({ list, total: list.length })
    } catch (err) {
      console.error('审核失败:', err)
      wx.showToast({ title: '操作失败', icon: 'none' })
    }
  },

  onPullDownRefresh() {
    this.loadList()
    wx.stopPullDownRefresh()
  }
})
