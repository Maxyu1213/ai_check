import options from '../data/options'
import species from '../data/species'

const STORAGE_KEY = 'mock_consults'

function delay(ms = 300) {
  return new Promise(r => setTimeout(r, ms))
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

function formatDate(d) {
  const date = d || new Date()
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const h = String(date.getHours()).padStart(2, '0')
  const min = String(date.getMinutes()).padStart(2, '0')
  return `${y}-${m}-${day} ${h}:${min}`
}

export function getSpeciesLabel(type, value) {
  const list = species[type]?.species || []
  return list.find(s => s.value === value)?.label || value
}

export function getOptionLabel(key, value) {
  const list = options[key]
  if (!list) return value
  return list.find(o => o.value === value)?.label || value
}

export async function mockLogin(username, password) {
  await delay(500)
  if (!username || !password) {
    throw { code: -1, message: '请输入用户名和密码' }
  }
  const role = 'user'
  return {
    code: 0,
    data: {
      token: 'mock-token-' + generateId(),
      user: {
        _id: generateId(),
        username,
        name: username,
        phone: '',
        role
      }
    }
  }
}

export async function mockRegister(data) {
  await delay(500)
  return {
    code: 0,
    data: {
      token: 'mock-token-' + generateId(),
      user: {
        _id: generateId(),
        username: data.username,
        name: data.name,
        phone: data.phone || '',
        role: 'user'
      }
    }
  }
}

export async function mockGetConsults(filter = {}) {
  await delay(400)
  const raw = localStorage.getItem(STORAGE_KEY)
  let list = raw ? JSON.parse(raw) : []
  if (filter.status && filter.status !== 'all') {
    list = list.filter(c => c.status === filter.status)
  }
  list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  return { code: 0, data: list }
}

export async function mockCreateConsult(data) {
  await delay(500)
  const raw = localStorage.getItem(STORAGE_KEY)
  const list = raw ? JSON.parse(raw) : []
  const consult = {
    _id: generateId(),
    ...data,
    status: 'pending',
    createdAt: formatDate()
  }
  list.push(consult)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  return { code: 0, data: consult }
}

export async function mockGetConsultDetail(id) {
  await delay(300)
  const raw = localStorage.getItem(STORAGE_KEY)
  const list = raw ? JSON.parse(raw) : []
  const consult = list.find(c => c._id === id)
  if (!consult) throw { code: -1, message: '咨询不存在' }

  const hasDiagnosis = consult.status === 'completed'
  const diagnosis = hasDiagnosis ? {
    _id: generateId(),
    consultId: id,
    disease: 'EHP',
    diseaseName: '虾肝肠胞虫病',
    severity: 'high',
    visualSymptoms: ['肝胰腺发白', '空肠空胃', '生长缓慢'],
    advice: '1. 立即停料2-3天，减轻肝胰腺负担\n2. 使用聚维酮碘全池消毒，浓度0.3-0.5ppm\n3. 拌料投喂保肝护肠类益生菌，连续5-7天\n4. 建议降低存塘密度30%，增开增氧机',
    analysis: '根据提交的样品照片和症状描述分析：\n1. 虾体肝胰腺区域明显发白、萎缩\n2. 肠道空肠空胃现象普遍\n3. 结合检测报告EHP阳性结果\n综合判断为虾肝肠胞虫病（EHP）感染。建议立即采取隔离和消毒措施。',
    diagnosedBy: 'AI',
    diagnosedAt: formatDate()
  } : null

  return { code: 0, data: { ...consult, diagnosis } }
}

export async function mockAdminLogin(username, password) {
  await delay(500)
  if (username !== 'admin') throw { code: -1, message: '管理员用户名错误' }
  if (password !== 'admin@123') throw { code: -1, message: '管理员密码错误' }
  return {
    code: 0,
    data: {
      token: 'mock-admin-token-' + generateId(),
      user: { _id: generateId(), username: 'admin', name: '管理员', phone: '', role: 'admin' }
    }
  }
}

export async function mockUploadFile() {
  await delay(800)
  return {
    code: 0,
    data: {
      path: '/mock-uploads/' + generateId() + '.jpg'
    }
  }
}

export async function mockAiAnalyze(consultId) {
  await delay(2000)
  const raw = localStorage.getItem(STORAGE_KEY)
  const list = raw ? JSON.parse(raw) : []
  const idx = list.findIndex(c => c._id === consultId)
  if (idx >= 0) {
    list[idx].status = 'completed'
    list[idx].analyzedAt = formatDate()
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  }
  return {
    code: 0,
    data: {
      diagnosisId: generateId(),
      disease: 'EHP',
      diseaseName: '虾肝肠胞虫病'
    }
  }
}

export async function mockGetReport(consultId) {
  await delay(300)
  return {
    code: 0,
    data: {
      html: '<h1>诊断报告</h1><p>模拟报告内容</p>'
    }
  }
}
