const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const { consultId } = event

  try {
    // 查询诊断结果
    const diagRes = await db.collection('diagnoses')
      .where({ consultId })
      .orderBy('diagnosedAt', 'desc')
      .limit(1)
      .get()

    if (diagRes.data.length === 0 || !diagRes.data[0].reportPdfFileId) {
      return { code: -1, message: '诊断报告未生成' }
    }

    const reportFileId = diagRes.data[0].reportPdfFileId

    // 获取临时下载URL
    const urlRes = await cloud.getTempFileURL({
      fileList: [reportFileId]
    })

    if (!urlRes.fileList || urlRes.fileList.length === 0) {
      return { code: -1, message: '获取下载链接失败' }
    }

    return {
      code: 0,
      data: {
        downloadUrl: urlRes.fileList[0].tempFileURL,
        fileName: `诊断报告_${consultId}.pdf`
      }
    }
  } catch (err) {
    console.error('downloadReport error:', err)
    return { code: -1, message: '获取下载链接失败' }
  }
}
