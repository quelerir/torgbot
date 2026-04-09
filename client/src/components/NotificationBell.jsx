import React, { useState } from 'react'
import { Bell, X } from 'lucide-react'

export default function NotificationBell({ notifications }) {
  const [isOpen, setIsOpen] = useState(false)
  const unread = notifications.filter(n => !n.read).length

  return (
    <div className='relative'>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className='relative p-2 hover:bg-gray-800 rounded-lg'
      >
        <Bell size={20} />
        {unread > 0 && (
          <span className='absolute top-0 right-0 w-5 h-5 bg-red-600 text-xs font-bold rounded-full flex items-center justify-center'>
            {unread}
          </span>
        )}
      </button>

      {isOpen && (
        <div className='absolute right-0 mt-2 w-96 bg-gray-900 border border-gray-800 rounded-lg shadow-xl'>
          <div className='p-4 border-b border-gray-800 flex justify-between items-center'>
            <h3 className='font-semibold'>Уведомления</h3>
            <button onClick={() => setIsOpen(false)}>
              <X size={18} />
            </button>
          </div>

          <div className='max-h-96 overflow-y-auto'>
            {notifications.length === 0 ? (
              <p className='p-4 text-center text-gray-500'>Нет уведомлений</p>
            ) : (
              notifications.map(notif => (
                <div 
                  key={notif.id}
                  className={`p-4 border-b border-gray-800 hover:bg-gray-800 ${!notif.read ? 'bg-blue-900' : ''}`}
                >
                  <p className='font-semibold text-sm'>{notif.action}</p>
                  <p className='text-xs text-gray-400 mt-1'>{notif.message}</p>
                  <p className='text-xs text-gray-600 mt-2'>
                    {new Date(notif.created_at).toLocaleTimeString('ru-RU')}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
