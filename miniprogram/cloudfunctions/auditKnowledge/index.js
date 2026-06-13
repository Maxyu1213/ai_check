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

    const { knowledgeId, action } = event

    if (action !== 'approve' && action !== 'reject') {
      return { code: -1, message: '无效操作' }
    }

    await db.collection('knowledge').doc(knowledgeId).update({
      data: {
        status: action === 'approve' ? 'approved' : 'rejected',
        updatedAt: db.serverDate()
      }
    })

    return { code: 0, message: '审核成功' }
  } catch (err) {
    console.error('auditKnowledge error:', err)
    return { code: -1, message: '审核失败' }
  }
}
