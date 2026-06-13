App({
  globalData: {
    token: '',
    userInfo: null,
    isAdmin: false,
    cloudReady: false
  },

  onLaunch() {
    this.initCloud()
    this.checkLogin()
  },

  initCloud() {
    if (wx.cloud) {
      wx.cloud.init({
        env: 'cloud1-d1gb5hjni58d4b465',
        traceUser: true
      })
      this.globalData.cloudReady = true
      console.log('云开发初始化成功')
    } else {
      console.error('云开发不可用，请升级基础库')
    }
  },

  checkLogin() {
    const token = wx.getStorageSync('token')
    const userInfo = wx.getStorageSync('userInfo')
    if (token && userInfo) {
      this.globalData.token = token
      this.globalData.userInfo = userInfo
      this.globalData.isAdmin = userInfo.role === 'admin' || userInfo.role === 'superadmin'
    }
  },

  setLoginData(token, userInfo) {
    this.globalData.token = token
    this.globalData.userInfo = userInfo || {}
    this.globalData.isAdmin = (userInfo && (userInfo.role === 'admin' || userInfo.role === 'superadmin')) || false
    wx.setStorageSync('token', token)
    wx.setStorageSync('userInfo', userInfo || {})
  },

  logout() {
    this.globalData.token = ''
    this.globalData.userInfo = null
    this.globalData.isAdmin = false
    wx.removeStorageSync('token')
    wx.removeStorageSync('userInfo')
  }
})
