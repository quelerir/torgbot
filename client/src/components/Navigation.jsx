import React from 'react'

const navItems = [
  { id: 'dashboard', icon: '📊', label: 'Dashboard' },
  { id: 'portfolio', icon: '💼', label: 'Портфель' },
  { id: 'bot', icon: '🤖', label: 'Статус Бота' },
  { id: 'charts', icon: '📈', label: 'Графики' },
  { id: 'trades', icon: '📋', label: 'Сделки' },
  { id: 'settings', icon: '⚙️', label: 'Настройки' },
]

export default function Navigation({ user, onLogout, activeView, onNavigate }) {
  return (
    <nav className='w-64 bg-gray-900 border-r border-gray-800 p-5 flex flex-col'>
      <div className='mb-8'>
        <h1 className='text-2xl font-bold text-blue-500'>📈 TorgBot</h1>
        <p className='text-xs text-gray-500 mt-1'>Trading Dashboard</p>
      </div>

      <div className='space-y-2 flex-1'>
        {navItems.map((item) => (
          <NavItem
            key={item.id}
            icon={item.icon}
            label={item.label}
            href={`#${item.id}`}
            isActive={activeView === item.id}
            onClick={() => onNavigate(item.id)}
          />
        ))}
      </div>

      <div className='border-t border-gray-800 pt-4'>
        <div className='card mb-4'>
          <p className='text-sm text-gray-400'>Пользователь</p>
          <p className='font-semibold'>{user?.username || 'User'}</p>
        </div>
        <button 
          onClick={onLogout}
          className='btn btn-secondary w-full'
        >
          Выход
        </button>
      </div>
    </nav>
  )
}

function NavItem({ icon, label, href, isActive, onClick }) {
  return (
    <a 
      href={href}
      onClick={onClick}
      className={`flex items-center space-x-3 p-3 rounded-lg transition ${
        isActive ? 'bg-blue-500/15 text-blue-300' : 'hover:bg-gray-800'
      }`}
    >
      <span className='text-xl'>{icon}</span>
      <span className='text-sm'>{label}</span>
    </a>
  )
}
