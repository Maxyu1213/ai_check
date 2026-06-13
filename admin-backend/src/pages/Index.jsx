import React from 'react'
import { useNavigate } from 'react-router-dom'
import { getCurrentUser, isAdmin } from '../utils/auth'

export default function Index() {
  const navigate = useNavigate()
  const user = getCurrentUser()

  const actions = [
    { icon: '📝', title: '新建咨询', desc: '填写养殖信息开始诊断', path: '/consult/create/step1', color: 'bg-blue-50 text-blue-600' },
    { icon: '📋', title: '我的咨询', desc: '查看历史咨询记录', path: '/consult/list', color: 'bg-green-50 text-green-600' },
    { icon: '🔧', title: '诊断管理', desc: '管理诊断记录（管理员）', path: '/admin/dashboard', color: 'bg-purple-50 text-purple-600', adminOnly: true },
  ]

  const tips = [
    { icon: '🦐', title: '虾类常见疫病', items: ['白斑综合征(WSSV)', '虾肝肠胞虫(EHP)', '急性肝胰腺坏死(AHPND)'] },
    { icon: '🐟', title: '鱼类常见疫病', items: ['草鱼出血病', '鲤春病毒血症(SVC)', '细菌性败血症'] },
    { icon: '🌡️', title: '水质管理建议', items: ['pH值维持在7.0-8.5', '溶氧量不低于4mg/L', '定期检测氨氮和亚硝酸盐'] },
  ]

  return (
    <div className="pb-20">
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white px-5 pt-8 pb-12">
        <h1 className="text-xl font-bold">
          {user?.name ? `${user.name}，你好` : '欢迎使用'}
        </h1>
        <p className="text-blue-200 text-sm mt-1">鱼虾疫病诊断系统 v1.0</p>
      </div>

      <div className="px-4 -mt-6 space-y-3">
        {actions
          .filter(a => !a.adminOnly || isAdmin())
          .map((action, i) => (
            <div
              key={i}
              onClick={() => navigate(action.path)}
              className="bg-white rounded-xl shadow-sm p-4 flex items-center gap-4 cursor-pointer active:scale-[0.98] transition-transform"
            >
              <div className={`w-12 h-12 rounded-xl ${action.color} flex items-center justify-center text-2xl flex-shrink-0`}>
                {action.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-gray-800">{action.title}</div>
                <div className="text-xs text-gray-400 mt-0.5">{action.desc}</div>
              </div>
              <div className="text-gray-300 text-lg">›</div>
            </div>
          ))}
      </div>

      <div className="px-4 mt-6 space-y-3">
        <h2 className="text-sm font-medium text-gray-500 px-1">养殖知识</h2>
        {tips.map((tip, i) => (
          <div key={i} className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">{tip.icon}</span>
              <span className="font-medium text-gray-700 text-sm">{tip.title}</span>
            </div>
            <div className="space-y-1">
              {tip.items.map((item, j) => (
                <div key={j} className="flex items-center gap-2 text-xs text-gray-500">
                  <div className="w-1 h-1 rounded-full bg-gray-300" />
                  {item}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
