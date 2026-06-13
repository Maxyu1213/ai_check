const config = require('../config/api')

const app = getApp()

function request(options) {
  return new Promise((resolve, reject) => {
    const { url, method = 'GET', data = {}, needAuth = true } = options

    const header = {
      'Content-Type': 'application/json'
    }

    if (needAuth && app.globalData.token) {
      header['Authorization'] = `Bearer ${app.globalData.token}`
    }

    wx.request({
      url: config.baseUrl + url,
      method,
      data,
      header,
      success(res) {
        if (res.statusCode === 200) {
          resolve(res.data)
        } else if (res.statusCode === 401) {
          app.logout()
          wx.redirectTo({ url: '/pages/login/index' })
          reject(new Error('未登录'))
        } else {
          reject(new Error(res.data.message || '请求失败'))
        }
      },
      fail(err) {
        reject(err)
      }
    })
  })
}

function uploadFile(filePath, fileType = 'photo') {
  return new Promise((resolve, reject) => {
    const url = fileType === 'photo' ? config.upload.photo : config.upload.file

    wx.uploadFile({
      url: config.baseUrl + url,
      filePath,
      name: 'file',
      header: {
        'Authorization': `Bearer ${app.globalData.token}`
      },
      success(res) {
        const data = JSON.parse(res.data)
        if (res.statusCode === 200) {
          resolve(data)
        } else {
          reject(new Error(data.message || '上传失败'))
        }
      },
      fail(err) {
        reject(err)
      }
    })
  })
}

module.exports = {
  get: (url, data) => request({ url, method: 'GET', data }),
  post: (url, data) => request({ url, method: 'POST', data }),
  put: (url, data) => request({ url, method: 'PUT', data }),
  del: (url, data) => request({ url, method: 'DELETE', data }),
  uploadFile
}
