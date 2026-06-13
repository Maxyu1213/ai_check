function formatDate(date, format = 'YYYY-MM-DD') {
  if (!date) return ''
  if (typeof date === 'string') date = new Date(date)

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hour = String(date.getHours()).padStart(2, '0')
  const minute = String(date.getMinutes()).padStart(2, '0')
  const second = String(date.getSeconds()).padStart(2, '0')

  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hour)
    .replace('mm', minute)
    .replace('ss', second)
}

function formatStatus(status) {
  const statusMap = {
    pending: '待诊断',
    analyzing: '分析中',
    completed: '已完成',
    failed: '失败',
    stored: '已入库'
  }
  return statusMap[status] || status
}

function formatSeverity(severity) {
  const map = {
    high: '高风险',
    medium: '中风险',
    low: '低风险'
  }
  return map[severity] || severity
}

function formatSpeciesType(type) {
  const map = {
    shrimp: '虾类',
    fish: '鱼类'
  }
  return map[type] || type
}

function formatTimeAgo(date) {
  if (!date) return ''
  if (typeof date === 'string') date = new Date(date)

  const now = new Date()
  const diff = now - date
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  if (days < 30) return `${days}天前`
  return formatDate(date)
}

module.exports = {
  formatDate,
  formatStatus,
  formatSeverity,
  formatSpeciesType,
  formatTimeAgo
}
