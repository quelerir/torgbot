import React, { useEffect, useState } from 'react'
import { io } from 'socket.io-client'
import Dashboard from './components/Dashboard'
import Navigation from './components/Navigation'
import NotificationCenter from './components/NotificationCenter'
import Settings from './components/Settings'
import './index.css'

const defaultView = 'dashboard'

function App() {
  const [socket, setSocket] = useState(null)
  const [user, setUser] = useState(null)
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeView, setActiveView] = useState(() => getViewFromHash())

  useEffect(() => {
    // Подключение к WebSocket
    const wsUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:5001'
    const newSocket = io(wsUrl, {
      reconnection: true,
      reconnectionDelayMax: 5000,
      reconnectionDelay: 1000
    })

    newSocket.on('connect', () => {
      console.log('Connected to WebSocket')
    })

    newSocket.on('disconnect', () => {
      console.log('Disconnected from WebSocket')
    })

    newSocket.on('bot-action', (data) => {
      setNotifications(prev => [
        { id: Date.now(), ...data, read: false },
        ...prev
      ])
    })

    newSocket.on('price-update', (data) => {
      // Обновление цен
      console.log('Price update:', data)
    })

    newSocket.on('portfolio-update', (data) => {
      // Обновление портфеля
      console.log('Portfolio update:', data)
    })

    setSocket(newSocket)

    // Проверка авторизации
    checkAuth()

    return () => newSocket.close()
  }, [])

  useEffect(() => {
    const handleHashChange = () => {
      setActiveView(getViewFromHash())
    }

    window.addEventListener('hashchange', handleHashChange)

    return () => {
      window.removeEventListener('hashchange', handleHashChange)
    }
  }, [])

  const handleNavigate = (view) => {
    setActiveView(view)
    window.location.hash = view
  }

  const checkAuth = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/me`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      if (response.ok) {
        const data = await response.json()
        setUser(data)
      } else {
        setUser(null)
      }
    } catch (error) {
      console.error('Auth check failed:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className='flex items-center justify-center min-h-screen'>
        <div className='spinner'></div>
      </div>
    )
  }

  if (!user) {
    return <LoginPage onSuccess={() => checkAuth()} />
  }

  return (
    <div className='flex h-screen bg-gray-950 text-white'>
      <Navigation
        user={user}
        onLogout={() => setUser(null)}
        activeView={activeView}
        onNavigate={handleNavigate}
      />
      
      <main className='flex-1 flex flex-col overflow-hidden'>
        <NotificationCenter 
          notifications={notifications} 
          onMarkAsRead={(id) => {
            setNotifications(prev => 
              prev.map(n => n.id === id ? { ...n, read: true } : n)
            )
          }}
        />
        
        <div className='flex-1 overflow-auto'>
          {activeView === 'dashboard' && <Dashboard socket={socket} user={user} activeView={activeView} onNavigate={handleNavigate} />}
          {activeView === 'settings' && <Settings onNavigate={handleNavigate} />}
          {activeView === 'portfolio' && <div className="p-6"><h2 className="text-2xl font-bold">Портфель</h2><p>В разработке...</p></div>}
          {activeView === 'bot' && <div className="p-6"><h2 className="text-2xl font-bold">Статус Бота</h2><p>В разработке...</p></div>}
          {activeView === 'charts' && <div className="p-6"><h2 className="text-2xl font-bold">Графики</h2><p>В разработке...</p></div>}
          {activeView === 'trades' && <div className="p-6"><h2 className="text-2xl font-bold">Сделки</h2><p>В разработке...</p></div>}
        </div>
      </main>
    </div>
  )
}

function LoginPage({ onSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })

      const data = await response.json()

      if (response.ok) {
        localStorage.setItem('token', data.token)
        onSuccess()
      } else {
        setError(data.message || 'Ошибка входа')
      }
    } catch (err) {
      setError('Ошибка соединения')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='min-h-screen bg-gradient-to-br from-gray-950 to-gray-900 flex items-center justify-center'>
      <div className='card w-full max-w-md'>
        <h1 className='text-3xl font-bold text-center mb-8'>TorgBot</h1>
        
        <form onSubmit={handleLogin} className='space-y-4'>
          <div>
            <label className='block text-sm mb-2'>Email</label>
            <input 
              type='email' 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder='your@email.com'
              required
            />
          </div>

          <div>
            <label className='block text-sm mb-2'>Пароль</label>
            <input 
              type='password' 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder='••••••••'
              required
            />
          </div>

          {error && <p className='text-red-400 text-sm'>{error}</p>}

          <button 
            type='submit' 
            disabled={loading}
            className='btn btn-primary w-full'
          >
            {loading ? 'Загрузка...' : 'Вход'}
          </button>
        </form>

        <p className='text-center text-sm text-gray-400 mt-4'>
          Нет аккаунта? <a href='#' className='text-blue-400'>Зарегистрироваться</a>
        </p>
      </div>
    </div>
  )
}

function getViewFromHash() {
  const hash = window.location.hash.replace('#', '')

  return hash || defaultView
}

export default App
