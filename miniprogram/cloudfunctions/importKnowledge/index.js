const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  try {
    // 验证管理员权限
    const userRes = await db.collection('users').where({ openid }).get()
    if (userRes.data.length === 0) {
      return { code: -1, message: '用户未登录' }
    }
    const role = userRes.data[0].role
    if (role !== 'admin' && role !== 'superadmin') {
      return { code: -1, message: '无权限' }
    }

    const { items } = event

    if (!items || !Array.isArray(items) || items.length === 0) {
      return { code: -1, message: '请提供导入数据' }
    }

    const now = new Date()
    const insertData = items.map(item => ({
      name: item.name,
      fullName: item.fullName || '',
      category: item.category || 'other',
      ctRules: item.ctRules || {},
      hazardLevel: item.hazardLevel || 'medium',
      symptoms: item.symptoms || [],
      recommendations: item.recommendations || [],
      source: 'official',
      status: 'approved',
      analysisCount: 0,
      createdAt: now,
      updatedAt: now
    }))

    // 批量插入
    const tasks = insertData.map(item => {
      return db.collection('knowledge').add({ data: item })
    })

    const results = await Promise.all(tasks)

    return {
      code: 0,
      message: `成功导入 ${results.length} 条知识`,
      data: { count: results.length }
    }
  } catch (err) {
    console.error('importKnowledge error:', err)
    return { code: -1, message: '导入失败' }
  }
}
