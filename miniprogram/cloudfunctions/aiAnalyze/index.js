const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

// Qwen API 配置
const QWEN_API_KEY = process.env.QWEN_API_KEY || ''
const QWEN_API_URL = 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions'

/**
 * AI分析云函数
 * 
 * 流程：
 * 1. 获取咨询数据（PDF + 照片 + 表单）
 * 2. 调用Qwen3.6-plus分析PDF（OCR提取Ct值等）
 * 3. 调用Qwen3.6-plus分析照片（识别症状）
 * 4. 检索知识库
 * 5. 生成诊断报告
 * 6. 知识库自我学习
 */

async function callQwen(messages) {
  const res = await fetch(QWEN_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${QWEN_API_KEY}`
    },
    body: JSON.stringify({
      model: 'qwen3.6-plus',
      messages,
      temperature: 0.3,
      max_tokens: 4096
    })
  })

  const data = await res.json()
  return data.choices[0].message.content
}

async function callQwenVision(images, prompt) {
  // 构建多模态消息
  const content = [
    { type: 'text', text: prompt }
  ]

  // 添加图片（最多10张）
  const imageUrls = images.slice(0, 10).map(url => ({
    type: 'image_url',
    image_url: { url }
  }))
  content.push(...imageUrls)

  const res = await fetch(QWEN_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${QWEN_API_KEY}`
    },
    body: JSON.stringify({
      model: 'qwen3.6-plus',
      messages: [{ role: 'user', content }],
      temperature: 0.3,
      max_tokens: 2048
    })
  })

  const data = await res.json()
  return data.choices[0].message.content
}

async function retrieveKnowledge(keywords) {
  const knowledgeRes = await db.collection('knowledge')
    .where({ status: 'approved' })
    .get()

  const knowledge = knowledgeRes.data

  // 简单关键词匹配
  const matched = knowledge.filter(k => {
    const nameMatch = keywords.some(kw => 
      k.name.toLowerCase().includes(kw.toLowerCase()) ||
      (k.fullName && k.fullName.toLowerCase().includes(kw.toLowerCase()))
    )
    const symptomMatch = k.symptoms && k.symptoms.some(s =>
      keywords.some(kw => s.includes(kw))
    )
    return nameMatch || symptomMatch
  })

  return matched.slice(0, 5) // 最多返回5条
}

async function selfLearn(diagnosisResult, consultData) {
  const { disease, symptoms, advice } = diagnosisResult

  // 查询是否已有该疫病
  const existRes = await db.collection('knowledge')
    .where({ name: disease })
    .get()

  const now = new Date()

  if (existRes.data.length > 0) {
    // 已有：追加症状和建议
    const existing = existRes.data[0]
    const newSymptoms = [...(existing.symptoms || [])]
    const newRecommendations = [...(existing.recommendations || [])]

    // 追加症状（去重，最多10条）
    if (symptoms) {
      symptoms.forEach(s => {
        if (!newSymptoms.includes(s) && newSymptoms.length < 10) {
          newSymptoms.push(s)
        }
      })
    }

    // 追加建议（去重，最多8条）
    if (advice) {
      const adviceList = advice.split('\n').filter(a => a.trim())
      adviceList.forEach(a => {
        if (!newRecommendations.includes(a) && newRecommendations.length < 8) {
          newRecommendations.push(a.trim())
        }
      })
    }

    await db.collection('knowledge').doc(existing._id).update({
      data: {
        symptoms: newSymptoms,
        recommendations: newRecommendations,
        analysisCount: (existing.analysisCount || 0) + 1,
        lastAnalysisAt: now,
        updatedAt: now
      }
    })
  } else {
    // 新疫病：创建条目（待审核）
    await db.collection('knowledge').add({
      data: {
        name: disease,
        fullName: diagnosisResult.diseaseName || '',
        category: diagnosisResult.category || 'other',
        hazardLevel: diagnosisResult.severity || 'medium',
        symptoms: symptoms || [],
        recommendations: advice ? advice.split('\n').filter(a => a.trim()) : [],
        source: 'ai',
        status: 'pending',
        analysisCount: 1,
        lastAnalysisAt: now,
        createdAt: now,
        updatedAt: now
      }
    })
  }
}

exports.main = async (event, context) => {
  const { consultId } = event

  try {
    // 1. 获取咨询数据
    const consultRes = await db.collection('consults').doc(consultId).get()
    if (!consultRes.data) {
      return { code: -1, message: '咨询不存在' }
    }
    const consult = consultRes.data

    // 更新状态为分析中
    await db.collection('consults').doc(consultId).update({
      data: { status: 'analyzing' }
    })

    // 2. 获取照片临时URL
    let imageUrls = []
    if (consult.imageFileIds && consult.imageFileIds.length > 0) {
      const urlRes = await cloud.getTempFileURL({
        fileList: consult.imageFileIds
      })
      imageUrls = (urlRes.fileList || []).map(f => f.tempFileURL)
    }

    // 3. 调用Qwen3.6-plus分析照片
    let visualSymptoms = []
    if (imageUrls.length > 0) {
      const visionPrompt = `你是一名水产疫病诊断专家。请分析这些照片，识别以下症状：

虾类：
- 体色异常：体色发暗、发红、发白、透明、发黄
- 肝胰腺：萎缩、发白、肿大、模糊
- 鳃部：鳃丝发黑、肿胀、附着物、残缺
- 甲壳：白斑点、红体、软壳、溃疡
- 行为：游塘、慢料、偷死、浮头、趴边

鱼类：
- 体色异常：体色发黑、发红、发白、褪色
- 体表：黏液增多、溃疡、出血、水霉、白点
- 鳃部：鳃丝发白、发黑、肿胀、糜烂
- 行为：浮头、趴边、狂游、旋转、呆滞、停食

请用JSON格式返回，格式如下：
{
  "visualSymptoms": ["症状1", "症状2", ...],
  "waterQuality": "水质观察（如有异常）",
  "confidence": "识别置信度（高/中/低）"
}`

      const visionResult = await callQwenVision(imageUrls, visionPrompt)
      try {
        const parsed = JSON.parse(visionResult)
        visualSymptoms = parsed.visualSymptoms || []
      } catch (e) {
        console.error('解析视觉分析结果失败:', e)
      }
    }

    // 4. 构建知识库上下文
    const keywords = [consult.species, ...(consult.symptoms || [])]
    const knowledgeContext = await retrieveKnowledge(keywords)

    // 5. 生成诊断报告
    const systemPrompt = `你是一名资深水产疫病诊断专家，擅长鱼虾类疫病诊断。
请根据以下信息给出诊断结论和处置建议。

知识库参考：
${knowledgeContext.map(k => 
  `- ${k.name}（${k.fullName}）: 症状[${(k.symptoms || []).join(',')}], 建议[${(k.recommendations || []).join(',')}]`
).join('\n') || '暂无知识库参考'}

请用JSON格式返回：
{
  "disease": "疫病代号（如EHP/WSSV等，如无明确疫病则填unknown）",
  "diseaseName": "疫病中文名称",
  "severity": "高风险/中风险/低风险",
  "analysis": "分析过程说明",
  "diagnosis": "诊断结论",
  "advice": "处置建议（分条列出）",
  "category": "virus/bacteria/parasite/other"
}`

    const userPrompt = `品种：${consult.speciesType === 'shrimp' ? '虾类' : '鱼类'} - ${consult.species}
养殖模式：${consult.farmingMode}
养殖阶段：${consult.stage}
存塘密度：${consult.density}

客户描述的症状：
外部症状：${consult.symptomLabels || '无'}
内部症状：${consult.internalSymptomLabels || '无'}

视觉模型识别的症状：
${visualSymptoms.length > 0 ? visualSymptoms.join('、') : '无'}

水质参数：
水温：${consult.waterTemp || '未填写'}℃
pH值：${consult.ph || '未填写'}
溶氧量：${consult.dissolvedOxygen || '未填写'}

死亡情况：
发病时间：${consult.deathDate || '未填写'}
死亡趋势：${consult.deathTrend || '未填写'}
日死亡率：${consult.dailyMortality || '未填写'}
累计死亡率：${consult.cumulativeMortality || '未填写'}

近期用药：${(consult.medications || []).join('、') || '无'}
是否做过检测：${consult.hasTested === 'yes' ? '是' : '否'}
检测项目：${(consult.testItems || []).join('、') || '无'}`

    const diagnosisResult = await callQwen([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ])

    // 解析诊断结果
    let diagnosisData
    try {
      // 提取JSON（可能包含在markdown代码块中）
      const jsonMatch = diagnosisResult.match(/\{[\s\S]*\}/)
      diagnosisData = jsonMatch ? JSON.parse(jsonMatch[0]) : {}
    } catch (e) {
      console.error('解析诊断结果失败:', e)
      diagnosisData = {
        disease: 'unknown',
        diseaseName: '待确认',
        severity: 'medium',
        advice: diagnosisResult
      }
    }

    // 6. 保存诊断结果
    const diagRes = await db.collection('diagnoses').add({
      data: {
        consultId,
        disease: diagnosisData.disease || 'unknown',
        diseaseName: diagnosisData.diseaseName || '待确认',
        severity: diagnosisData.severity || 'medium',
        visualSymptoms,
        advice: diagnosisData.advice || '',
        analysis: diagnosisData.analysis || '',
        diagnosedBy: 'AI',
        diagnosedAt: db.serverDate(),
        savedToKnowledge: true
      }
    })

    // 7. 更新咨询状态
    await db.collection('consults').doc(consultId).update({
      data: {
        status: 'completed',
        aiAnalysisResult: diagnosisData,
        analyzedAt: db.serverDate()
      }
    })

    // 8. 知识库自我学习
    await selfLearn(diagnosisData, consult)

    return {
      code: 0,
      data: {
        diagnosisId: diagRes._id,
        disease: diagnosisData.disease,
        diseaseName: diagnosisData.diseaseName
      }
    }
  } catch (err) {
    console.error('aiAnalyze error:', err)

    // 失败时更新状态
    try {
      await db.collection('consults').doc(consultId).update({
        data: { status: 'failed' }
      })
    } catch (e) {}

    return { code: -1, message: 'AI分析失败: ' + err.message }
  }
}
