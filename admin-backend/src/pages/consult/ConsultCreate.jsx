import React from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import CreateStep1 from './CreateStep1'
import CreateStep2 from './CreateStep2'
import CreateStep3 from './CreateStep3'

export default function ConsultCreate() {
  const { step } = useParams()
  const stepNum = parseInt(step?.replace('step', '') || '1')
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="sticky top-0 bg-white z-10 shadow-sm">
        <div className="flex items-center px-4 py-3 border-b border-gray-100">
          <button onClick={() => navigate('/')}
            className="flex items-center gap-1 text-sm text-gray-500 hover:text-blue-600 transition-colors"
          >
            <span className="text-lg leading-none">‹</span>
            <span>返回</span>
          </button>
          <div className="flex-1 flex justify-center">
            <div className="flex items-center gap-1">
            {[1, 2, 3].map(s => (
              <React.Fragment key={s}>
                <div className={`flex items-center gap-1.5 ${s > stepNum ? 'opacity-40' : ''}`}>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium ${
                    s <= stepNum ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'
                  }`}>{s}</div>
                  <span className="text-xs text-gray-600 hidden sm:inline">
                    {['基础信息', '症状选择', '水质+上传'][s - 1]}
                  </span>
                </div>
                {s < 3 && (
                  <div className={`w-8 h-px mx-1 ${s < stepNum ? 'bg-blue-600' : 'bg-gray-300'}`} />
                )}
              </React.Fragment>
            ))}
            </div>
          </div>
        </div>
      </div>
      {stepNum === 1 && <CreateStep1 />}
      {stepNum === 2 && <CreateStep2 />}
      {stepNum === 3 && <CreateStep3 />}
    </div>
  )
}
