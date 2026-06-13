module.exports = {
  devMode: true,
  baseUrl: 'https://your-api-domain.com',

  auth: {
    login: '/api/auth/miniprogram/login',
    bindPhone: '/api/auth/miniprogram/bind-phone'
  },

  consult: {
    create: '/api/consult/create',
    list: '/api/consult/list',
    detail: (id) => `/api/consult/${id}`
  },

  upload: {
    photo: '/api/upload/photo',
    file: '/api/upload/file'
  },

  knowledge: {
    list: '/api/knowledge/list',
    detail: (id) => `/api/knowledge/${id}`
  },

  admin: {
    pendingList: '/api/admin/consult/pending',
    consultDetail: (id) => `/api/admin/consult/${id}`,
    diagnosisCreate: '/api/admin/diagnosis/create',
    knowledgeAudit: '/api/admin/knowledge/audit'
  }
}
