const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const { consultId } = event

  try {
    const res = await db.collection('consults').doc(consultId).get()
    if (!res.data) {
      return { code: -1, message: '咨询不存在' }
    }

    // 生成图片下载URL
    const imageUrls = []
    if (res.data.imageFileIds && res.data.imageFileIds.length > 0) {
      const urlRes = await cloud.getTempFileURL({
        fileList: res.data.imageFileIds
      })
      imageUrls.push(...(urlRes.fileList || []).map(f => f.tempFileURL))
    }

    const pondImageUrls = []
    if (res.data.pondImageFileIds && res.data.pondImageFileIds.length > 0) {
      const urlRes = await cloud.getTempFileURL({
        fileList: res.data.pondImageFileIds
      })
      pondImageUrls.push(...(urlRes.fileList || []).map(f => f.tempFileURL))
    }

    // 生成报告PDF下载URL
    let reportUrl = ''
    if (res.data.reportFileId) {
      const urlRes = await cloud.getTempFileURL({
        fileList: [res.data.reportFileId]
      })
      if (urlRes.fileList && urlRes.fileList.length > 0) {
        reportUrl = urlRes.fileList[0].tempFileURL
      }
    }

    // 查询诊断结果
    let diagnosis = null
    const diagRes = await db.collection('diagnoses')
      .where({ consultId })
      .orderBy('diagnosedAt', 'desc')
      .limit(1)
      .get()
    if (diagRes.data.length > 0) {
      diagnosis = diagRes.data[0]
      // 生成诊断报告PDF下载URL
      if (diagnosis.reportPdfFileId) {
        const urlRes = await cloud.getTempFileURL({
          fileList: [diagnosis.reportPdfFileId]
        })
        if (urlRes.fileList && urlRes.fileList.length > 0) {
          diagnosis.reportPdfUrl = urlRes.fileList[0].tempFileURL
        }
      }
    }

    return {
      code: 0,
      data: {
        ...res.data,
        imageUrls,
        pondImageUrls,
        reportUrl,
        diagnosis
      }
    }
  } catch (err) {
    console.error('getConsultDetail error:', err)
    return { code: -1, message: '查询失败' }
  }
}
