const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

/**
 * 生成诊断报告PDF
 * 
 * 注意：云函数环境不支持完整的Puppeteer
 * 这里使用HTML模板 + 简单文本转PDF的方式
 * 如果需要完整PDF渲染，建议使用独立服务器
 */

function generateHTMLReport(diagnosis, consult) {
  const severityClass = {
    high: 'color: #dc2626; background: #fee2e2',
    medium: 'color: #a16207; background: #fef9c3',
    low: 'color: #16a34a; background: #dcfce7'
  }

  const severityText = {
    high: '高风险',
    medium: '中风险',
    low: '低风险'
  }

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: 'Microsoft YaHei', sans-serif; padding: 40px; color: #333; }
    .header { text-align: center; border-bottom: 2px solid #1e40af; padding-bottom: 20px; margin-bottom: 30px; }
    .title { font-size: 24px; font-weight: bold; color: #1e40af; }
    .subtitle { font-size: 14px; color: #666; margin-top: 8px; }
    .section { margin-bottom: 24px; }
    .section-title { font-size: 16px; font-weight: bold; color: #1e40af; border-left: 4px solid #1e40af; padding-left: 12px; margin-bottom: 12px; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .info-item { display: flex; }
    .info-label { color: #666; min-width: 100px; }
    .info-value { color: #333; }
    .severity-badge { display: inline-block; padding: 4px 12px; border-radius: 4px; font-size: 14px; ${severityClass[diagnosis.severity] || severityClass.medium} }
    .advice-item { padding: 8px 0; border-bottom: 1px dashed #eee; }
    .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #999; text-align: center; }
  </style>
</head>
<body>
  <div class="header">
    <div class="title">鱼虾疫病诊断报告</div>
    <div class="subtitle">报告编号：${consultId} | 生成时间：${new Date().toLocaleString('zh-CN')}</div>
  </div>

  <div class="section">
    <div class="section-title">养殖信息</div>
    <div class="info-grid">
      <div class="info-item"><span class="info-label">品种：</span><span class="info-value">${consult.speciesType === 'shrimp' ? '虾类' : '鱼类'} - ${consult.species}</span></div>
      <div class="info-item"><span class="info-label">养殖模式：</span><span class="info-value">${consult.farmingMode}</span></div>
      <div class="info-item"><span class="info-label">养殖面积：</span><span class="info-value">${consult.area}</span></div>
      <div class="info-item"><span class="info-label">养殖阶段：</span><span class="info-value">${consult.stage}</span></div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">诊断结果</div>
    <div class="info-grid">
      <div class="info-item"><span class="info-label">确诊疫病：</span><span class="info-value">${diagnosis.diseaseName}</span></div>
      <div class="info-item"><span class="info-label">风险等级：</span><span class="severity-badge">${severityText[diagnosis.severity] || diagnosis.severity}</span></div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">分析说明</div>
    <div>${diagnosis.analysis || '暂无分析说明'}</div>
  </div>

  <div class="section">
    <div class="section-title">处置建议</div>
    ${(diagnosis.advice || '').split('\n').filter(a => a.trim()).map(a => `<div class="advice-item">• ${a.trim()}</div>`).join('') || '暂无处置建议'}
  </div>

  <div class="footer">
    <p>本报告由AI辅助生成，仅供参考，不作为最终诊断依据。</p>
    <p>如需专业诊断，请联系水产疫病诊断专家。</p>
  </div>
</body>
</html>
  `.trim()
}

exports.main = async (event, context) => {
  const { consultId } = event

  try {
    // 获取咨询数据
    const consultRes = await db.collection('consults').doc(consultId).get()
    if (!consultRes.data) {
      return { code: -1, message: '咨询不存在' }
    }

    // 获取诊断结果
    const diagRes = await db.collection('diagnoses')
      .where({ consultId })
      .orderBy('diagnosedAt', 'desc')
      .limit(1)
      .get()

    if (diagRes.data.length === 0) {
      return { code: -1, message: '诊断结果未生成' }
    }
    const diagnosis = diagRes.data[0]

    // 生成HTML报告
    const html = generateHTMLReport(diagnosis, consultRes.data)

    // 保存HTML到云存储
    const htmlFileRes = await cloud.uploadFile({
      cloudPath: `reports/${consultId}_report.html`,
      fileContent: Buffer.from(html, 'utf-8')
    })

    // 更新诊断记录的HTML文件ID
    await db.collection('diagnoses').doc(diagnosis._id).update({
      data: {
        reportHtmlFileId: htmlFileRes.fileID,
        reportHtml: html
      }
    })

    return {
      code: 0,
      data: {
        htmlFileId: htmlFileRes.fileID,
        message: '报告已生成（HTML格式）'
      }
    }
  } catch (err) {
    console.error('generateReportPdf error:', err)
    return { code: -1, message: '报告生成失败' }
  }
}
