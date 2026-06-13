const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const { knowledgeId } = event

  try {
    const res = await db.collection('knowledge').doc(knowledgeId).get()
    if (!res.data) {
      return { code: -1, message: '知识不存在' }
    }

    // 增加分析次数
    await db.collection('knowledge').doc(knowledgeId).update({
      data: {
        analysisCount: db.command.inc(1),
        lastAnalysisAt: db.serverDate()
      }
    })

    return {
      code: 0,
      data: res.data
    }
  } catch (err) {
    console.error('getKnowledgeDetail error:', err)
    return { code: -1, message: '查询失败' }
  }
}
