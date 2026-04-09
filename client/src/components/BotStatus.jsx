import React from 'react'

export default function BotStatus({ status }) {
  return (
    <div className='card'>
      <div className='card-header'>🤖 Статус Бота</div>
      
      <div className='space-y-3'>
        <div className='flex items-center justify-between'>
          <span>Статус:</span>
          <span className={`flex items-center space-x-2 ${status === 'running' ? 'text-green-400' : 'text-red-400'}`}>
            <div className={`w-3 h-3 rounded-full ${status === 'running' ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`}></div>
            <span>{status === 'running' ? '🟢 Работает' : '🔴 Остановлен'}</span>
          </span>
        </div>

        <hr className='border-gray-700' />

        <div>
          <p className='text-xs text-gray-400 mb-2'>Последнее действие</p>
          <p className='text-sm'>Продал 10 YNDX по $100</p>
          <p className='text-xs text-gray-500'>2 часа назад</p>
        </div>

        <div>
          <p className='text-xs text-gray-400 mb-2'>Сегодня сделок</p>
          <p className='text-2xl font-bold text-blue-400'>5</p>
        </div>

        <div>
          <p className='text-xs text-gray-400 mb-2'>Прибыль за сегодня</p>
          <p className='text-2xl font-bold text-green-400'>+$245.50</p>
        </div>
      </div>
    </div>
  )
}
