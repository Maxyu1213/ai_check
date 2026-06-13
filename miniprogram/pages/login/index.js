const cloud = require('../../utils/cloud')
const auth = require('../../utils/auth')

const app = getApp()

Page({
  data: {
    loading: false
  },

  onLoad() {
    if (auth.checkAuth()) {
      wx.switchTab({ url: '/pages/index/index' })
    }
  },

  async handleLogin() {
    if (this.data.loading) return
    this.setData({ loading: true })

    try {
      const config = require('../../config/api')

      if (config.devMode) {
        const devUser = {
          id: 'dev-001',
          name: '开发测试用户',
          role: 'employee',
          avatar_url: ''
        }
        app.setLoginData('dev-token-' + Date.now(), devUser)
        wx.showToast({ title: '开发模式登录', icon: 'success' })
        setTimeout(() => {
          wx.switchTab({ url: '/pages/index/index' })
        }, 500)
        this.setData({ loading: false })
        return
      }

      const loginData = await auth.login()

      const res = await cloud.login({
        code: loginData.code,
        userInfo: loginData.userInfo
      })

      app.setLoginData(res.token, res.userInfo)

      wx.showToast({ title: '登录成功', icon: 'success' })

      setTimeout(() => {
        wx.switchTab({ url: '/pages/index/index' })
      }, 500)
    } catch (err) {
      console.error('登录失败:', err)
      wx.showToast({ title: '登录失败，请重试', icon: 'none' })
    } finally {
      this.setData({ loading: false })
    }
  }
})
