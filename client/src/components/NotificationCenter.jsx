import React from 'react'

export default function NotificationCenter({ notifications, onMarkAsRead }) {
  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <div className='bg-gray-900 border-b border-gray-800 p-4'>
      <div className='max-w-7xl mx-auto'>
        <div className='flex items-center justify-between mb-3'>
          <h3 className='font-semibold'>🔔 Уведомления от Бота ({unreadCount})</h3>
          {unreadCount > 0 && (
            <span className='px-2 py-1 bg-red-600 rounded text-xs'>{unreadCount}</span>
          )}
        </div>

        <div className='flex space-x-2 overflow-x-auto pb-2'>
          {notifications.slice(0, 5).map(notif => (
            <div 
              key={notif.id}
              className='flex-shrink-0 bg-gray-800 border border-gray-700 rounded-lg p-3 min-w-80 cursor-pointer hover:bg-gray-700 transition'
              onClick={() => onMarkAsRead(notif.id)}
            >
              <div className='flex justify-between items-start mb-2'>
                <span className='text-sm font-semibold'>{notif.action || 'Событие'}</span>
                {!notif.read && <div className='w-2 h-2 bg-red-500 rounded-full'></div>}
              </div>
              <p className='text-xs text-gray-300 mb-2'>{notif.message}</p>
              <p className='text-xs text-gray-500'>
                {new Date(notif.created_at || notif.timestamp).toLocaleTimeString('ru-RU')}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
