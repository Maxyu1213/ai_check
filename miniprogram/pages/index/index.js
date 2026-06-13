const cloud = require('../../utils/cloud')
const auth = require('../../utils/auth')

const app = getApp()

Page({
  data: {
    userInfo: null,
    isAdmin: false,
    stats: {
      totalConsults: 0,
      pendingCount: 0,
      completedCount: 0
    }
  },

  onLoad() {
    auth.requireAuth(() => {
      this.setData({
        userInfo: app.globalData.userInfo,
        isAdmin: app.globalData.isAdmin
      })
      this.loadStats()
    })
  },

  onShow() {
    if (auth.checkAuth()) {
      this.setData({
        userInfo: app.globalData.userInfo,
        isAdmin: app.globalData.isAdmin
      })
    }
  },

  async loadStats() {
    try {
      const res = await cloud.getConsultList({ page: 1, pageSize: 1 })
      this.setData({
        'stats.totalConsults': res.total || 0,
        'stats.pendingCount': res.pending || 0,
        'stats.completedCount': res.completed || 0
      })
    } catch (err) {
      console.error('加载统计失败:', err)
    }
  },

  navigateToCreate() {
    wx.navigateTo({ url: '/pages/consult/create-step1' })
  },

  navigateToConsultList() {
    wx.switchTab({ url: '/pages/consult/list' })
  },

  navigateToKnowledgeAdmin() {
    if (this.data.isAdmin) {
      wx.navigateTo({ url: '/pages/admin/knowledge/list' })
    } else {
      wx.showToast({ title: '暂无权限', icon: 'none' })
    }
  },

  navigateToAdmin() {
    if (this.data.isAdmin) {
      wx.navigateTo({ url: '/pages/admin/diagnosis/list' })
    } else {
      wx.showToast({ title: '暂无权限', icon: 'none' })
    }
  }
})
