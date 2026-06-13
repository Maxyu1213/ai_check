const app = getApp()

Page({
  data: {
    userInfo: null,
    isAdmin: false
  },

  onLoad() {
    this.loadUserInfo()
  },

  onShow() {
    this.loadUserInfo()
  },

  loadUserInfo() {
    const userInfo = wx.getStorageSync('userInfo')
    const isAdmin = userInfo && (userInfo.role === 'admin' || userInfo.role === 'superadmin')
    this.setData({
      userInfo: userInfo || {},
      isAdmin
    })
  },

  navigateToAdmin() {
    wx.navigateTo({ url: '/pages/admin/diagnosis/list' })
  },

  handleLogout() {
    wx.showModal({
      title: '退出登录',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('userInfo')
          wx.removeStorageSync('token')
          app.globalData.userInfo = null
          app.globalData.isLoggedIn = false
          wx.reLaunch({ url: '/pages/login/index' })
        }
      }
    })
  }
})