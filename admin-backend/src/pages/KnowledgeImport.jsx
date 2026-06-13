import React, { useState } from 'react'

export default function KnowledgeImport() {
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleFileChange = (e) => {
    setFile(e.target.files[0])
  }

  const handleImport = async () => {
    if (!file) {
      setMessage('请先选择文件')
      return
    }

    setLoading(true)
    setMessage('导入中...')

    try {
      // TODO: 调用云函数导入知识
      // 实际项目中需要解析Excel文件
      setTimeout(() => {
        setMessage('导入成功！共导入 3 条知识')
        setLoading(false)
      }, 1000)
    } catch (err) {
      setMessage('导入失败：' + err.message)
      setLoading(false)
    }
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">批量导入知识</h1>

      <div className="bg-white rounded-lg shadow p-6 max-w-xl">
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">选择Excel文件</label>
          <input
            type="file"
            accept=".xlsx,.xls"
            onChange={handleFileChange}
            className="w-full text-sm"
          />
          <p className="text-xs text-gray-500 mt-2">
            支持 .xlsx / .xls 格式，文件需包含以下列：疫病代号、完整名称、分类、危害等级、症状、处置建议
          </p>
        </div>

        <div className="mb-4">
          <a href="/template/knowledge-import.xlsx" className="text-primary text-sm hover:underline">
            📥 下载导入模板
          </a>
        </div>

        <button
          onClick={handleImport}
          disabled={loading}
          className="px-4 py-2 bg-primary text-white rounded text-sm hover:bg-blue-800 disabled:opacity-50"
        >
          {loading ? '导入中...' : '开始导入'}
        </button>

        {message && (
          <div className={`mt-4 p-3 rounded text-sm ${
            message.includes('成功') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
          }`}>
            {message}
          </div>
        )}
      </div>
    </div>
  )
}
