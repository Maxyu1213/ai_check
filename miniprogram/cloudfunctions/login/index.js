const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  try {
    // 查询用户是否存在
    const userRes = await db.collection('users').where({ openid }).get()

    let userInfo
    if (userRes.data.length === 0) {
      // 新用户，自动创建
      userInfo = {
        openid,
        name: event.userInfo?.nickName || '用户',
        role: 'employee',
        createdAt: db.serverDate()
      }
      await db.collection('users').add({ data: userInfo })
    } else {
      userInfo = userRes.data[0]
    }

    // 生成简单token（生产环境应使用JWT）
    const token = `token-${openid}-${Date.now()}`

    return {
      code: 0,
      data: {
        token,
        userInfo: {
          id: userInfo._id,
          name: userInfo.name,
          role: userInfo.role,
          avatar_url: event.userInfo?.avatarUrl || ''
        }
      }
    }
  } catch (err) {
    console.error('login error:', err)
    return { code: -1, message: '登录失败' }
  }
}
