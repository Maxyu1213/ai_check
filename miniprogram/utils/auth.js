const app = getApp()

function login() {
  return new Promise((resolve, reject) => {
    wx.login({
      success(loginRes) {
        if (!loginRes.code) {
          reject(new Error('获取code失败'))
          return
        }

        wx.getUserInfo({
          success(userRes) {
            resolve({
              code: loginRes.code,
              userInfo: userRes.userInfo
            })
          },
          fail() {
            resolve({
              code: loginRes.code,
              userInfo: null
            })
          }
        })
      },
      fail(err) {
        reject(err)
      }
    })
  })
}

function checkAuth() {
  const token = wx.getStorageSync('token')
  const userInfo = wx.getStorageSync('userInfo')
  return !!(token && userInfo)
}

function requireAuth(callback) {
  if (checkAuth()) {
    callback && callback()
  } else {
    wx.redirectTo({ url: '/pages/login/index' })
  }
}

module.exports = {
  login,
  checkAuth,
  requireAuth
}
