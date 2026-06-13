const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const { page = 1, pageSize = 10, category = '', search = '', status = '' } = event

  try {
    // 判断是否为管理员
    let isAdmin = false
    try {
      const userRes = await db.collection('users').where({ openid }).get()
      if (userRes.data.length > 0) {
        const role = userRes.data[0].role
        isAdmin = role === 'admin' || role === 'superadmin'
      }
    } catch (e) {
      // 忽略用户查询错误
    }

    // 构建查询条件
    let where = {}
    
    // 非管理员只能看已批准的
    if (!isAdmin) {
      where.status = 'approved'
    } else if (status) {
      // 管理员可按状态筛选
      where.status = status
    }

    if (category) {
      where.category = category
    }
    if (search) {
      where.name = db.RegExp({
        regexp: search,
        options: 'i'
      })
    }

    // 查询总数
    const countRes = await db.collection('knowledge').where(where).count()
    const total = countRes.total

    // 分页查询
    const listRes = await db.collection('knowledge')
      .where(where)
      .orderBy('analysisCount', 'desc')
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
    console.error('getKnowledgeList error:', err)
    return { code: -1, message: '查询失败' }
  }
}
