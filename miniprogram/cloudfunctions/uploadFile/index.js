const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async (event, context) => {
  const { filePath, fileName, type = 'photo' } = event

  try {
    // 根据类型确定云存储路径
    const cloudPath = type === 'file'
      ? `reports/${Date.now()}-${fileName}`
      : `images/${Date.now()}-${fileName}`

    // 读取本地文件并上传到云存储
    const fs = require('fs')
    const fileContent = fs.readFileSync(filePath)

    const uploadRes = await cloud.uploadFile({
      cloudPath,
      fileContent
    })

    return {
      code: 0,
      data: {
        fileID: uploadRes.fileID,
        fileName,
        url: uploadRes.fileID // 云存储fileID可直接用于下载
      }
    }
  } catch (err) {
    console.error('uploadFile error:', err)
    return { code: -1, message: '上传失败' }
  }
}
