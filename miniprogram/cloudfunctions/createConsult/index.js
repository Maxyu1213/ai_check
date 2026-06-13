const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  try {
    // 获取用户信息
    const userRes = await db.collection('users').where({ openid }).get()
    if (userRes.data.length === 0) {
      return { code: -1, message: '用户未登录' }
    }
    const userId = userRes.data[0]._id

    // 创建咨询记录
    const consultData = {
      userId,
      speciesType: event.speciesType,
      species: event.species,
      farmingMode: event.farmingMode,
      area: event.area,
      stage: event.stage,
      density: event.density,
      symptoms: event.symptoms || [],
      internalSymptoms: event.internalSymptoms || [],
      deathDate: event.deathDate || '',
      deathTrend: event.deathTrend || '',
      dailyMortality: event.dailyMortality || '',
      cumulativeMortality: event.cumulativeMortality || '',
      medications: event.medications || [],
      hasTested: event.hasTested || '',
      testItems: event.testItems || [],
      waterTemp: event.waterTemp || 0,
      ph: event.ph || '',
      dissolvedOxygen: event.dissolvedOxygen || '',
      reportFileId: event.reportFileId || '',
      reportFileName: event.reportFileName || '',
      imageFileIds: event.imageFileIds || [],
      pondImageFileIds: event.pondImageFileIds || [],
      status: 'pending',
      createdAt: db.serverDate()
    }

    const res = await db.collection('consults').add({ data: consultData })

    return {
      code: 0,
      data: { id: res._id }
    }
  } catch (err) {
    console.error('createConsult error:', err)
    return { code: -1, message: '创建咨询失败' }
  }
}
