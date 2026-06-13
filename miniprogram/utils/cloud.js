const app = getApp()

/**
 * 云函数调用封装
 * 替代原有的 HTTP 请求方式
 */

function callCloudFunction(name, data = {}) {
  return new Promise((resolve, reject) => {
    if (!app.globalData.cloudReady) {
      reject(new Error('云开发未初始化'))
      return
    }

    wx.cloud.callFunction({
      name,
      data,
      success(res) {
        if (res.result.code === 0) {
          resolve(res.result.data)
        } else {
          reject(new Error(res.result.message || '请求失败'))
        }
      },
      fail(err) {
        console.error(`云函数 ${name} 调用失败:`, err)
        reject(err)
      }
    })
  })
}

/**
 * 上传文件到云存储
 */
function uploadToCloud(filePath, fileName, type = 'photo') {
  return callCloudFunction('uploadFile', {
    filePath,
    fileName,
    type
  })
}

/**
 * 批量上传图片
 */
async function uploadImages(imagePaths, type = 'photo') {
  const fileIds = []
  for (let i = 0; i < imagePaths.length; i++) {
    const path = imagePaths[i]
    const fileName = `image_${Date.now()}_${i}.jpg`
    try {
      const res = await uploadToCloud(path, fileName, type)
      fileIds.push(res.fileID)
    } catch (err) {
      console.error(`上传图片 ${i} 失败:`, err)
    }
  }
  return fileIds
}

module.exports = {
  callCloudFunction,
  uploadToCloud,
  uploadImages,

  // 便捷方法
  login: (data) => callCloudFunction('login', data),
  createConsult: (data) => callCloudFunction('createConsult', data),
  getConsultList: (data) => callCloudFunction('getConsultList', data),
  getConsultDetail: (consultId) => callCloudFunction('getConsultDetail', { consultId }),
  downloadReport: (consultId) => callCloudFunction('downloadReport', { consultId }),
  aiAnalyze: (consultId) => callCloudFunction('aiAnalyze', { consultId }),
  generateReportPdf: (consultId) => callCloudFunction('generateReportPdf', { consultId }),
  getKnowledgeList: (data) => callCloudFunction('getKnowledgeList', data),
  getKnowledgeDetail: (knowledgeId) => callCloudFunction('getKnowledgeDetail', { knowledgeId }),
  createKnowledge: (data) => callCloudFunction('createKnowledge', data),
  updateKnowledge: (data) => callCloudFunction('updateKnowledge', data),
  auditKnowledge: (data) => callCloudFunction('auditKnowledge', data),
  importKnowledge: (data) => callCloudFunction('importKnowledge', data)
}
