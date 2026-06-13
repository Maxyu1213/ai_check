const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const { page = 1, pageSize = 10, status = '' } = event

  try {
    // 获取用户信息
    const userRes = await db.collection('users').where({ openid }).get()
    if (userRes.data.length === 0) {
      return { code: -1, message: '用户未登录' }
    }
    const userId = userRes.data[0]._id
    const role = userRes.data[0].role

    // 构建查询条件
    let where = {}
    if (role === 'employee') {
      where.userId = userId
    }
    if (status) {
      where.status = status
    }

    // 查询总数
    const countRes = await db.collection('consults').where(where).count()
    const total = countRes.total

    // 分页查询
    const listRes = await db.collection('consults')
      .where(where)
      .orderBy('createdAt', 'desc')
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .get()

    return {
      code: 0,
      data: {
        list: listRes.data,
        total,
        page,
        pageSize
      }
    }
  } catch (err) {
    console.error('getConsultList error:', err)
    return { code: -1, message: '查询失败' }
  }
}
