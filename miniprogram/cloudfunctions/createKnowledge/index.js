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

    const { name, fullName, category, hazardLevel, symptoms, recommendations, ctRules, source, status } = event

    if (!name) {
      return { code: -1, message: '疫病代号不能为空' }
    }

    // 检查是否已存在
    const existRes = await db.collection('knowledge').where({ name }).get()
    if (existRes.data.length > 0) {
      return { code: -1, message: '该疫病代号已存在' }
    }

    const now = new Date()

    const knowledgeData = {
      name,
      fullName: fullName || '',
      category: category || 'other',
      hazardLevel: hazardLevel || 'medium',
      symptoms: symptoms || [],
      recommendations: recommendations || [],
      ctRules: ctRules || {},
      source: source || 'manual',
      status: status || 'approved',
      analysisCount: 0,
      createdAt: now,
      updatedAt: now
    }

    const res = await db.collection('knowledge').add({ data: knowledgeData })

    return {
      code: 0,
      data: { id: res._id },
      message: '添加成功'
    }
  } catch (err) {
    console.error('createKnowledge error:', err)
    return { code: -1, message: '添加失败' }
  }
}
