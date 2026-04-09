import React, { useEffect, useState } from 'react'
import ChartComponent from './Chart'
import BotStatus from './BotStatus'
import Portfolio from './Portfolio'

export default function Dashboard({ socket, user, activeView, onNavigate }) {
  const [portfolio, setPortfolio] = useState(null)
  const [trades, setTrades] = useState([])
  const [botStatus, setBotStatus] = useState('stopped')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPortfolio()
    fetchTrades()
    fetchBotStatus()
  }, [])

  useEffect(() => {
    if (!socket) return

    socket.on('portfolio-update', (data) => {
      setPortfolio(data)
    })

    socket.on('bot-action', (data) => {
      console.log('Bot action:', data)
    })

    return () => {
      socket.off('portfolio-update')
      socket.off('bot-action')
    }
  }, [socket])

  const fetchPortfolio = async () => {
    try {
      const res = await fetch('/api/portfolio', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      })
      if (res.ok) {
        const data = await res.json()
        setPortfolio(data)
      }
    } catch (error) {
      console.error('Failed to fetch portfolio:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchTrades = async () => {
    try {
      const res = await fetch('/api/trades', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      })
      if (res.ok) {
        const data = await res.json()
        setTrades(data)
      }
    } catch (error) {
      console.error('Failed to fetch trades:', error)
    }
  }

  const fetchBotStatus = async () => {
    try {
      const res = await fetch('/api/bot/status', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      })
      if (res.ok) {
        const data = await res.json()
        setBotStatus(data.status)
      }
    } catch (error) {
      console.error('Failed to fetch bot status:', error)
    }
  }

  const handleBotToggle = async () => {
    try {
      const endpoint = botStatus === 'running' ? '/api/bot/stop' : '/api/bot/start'
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      })
      if (res.ok) {
        fetchBotStatus()
      }
    } catch (error) {
      console.error('Failed to toggle bot:', error)
    }
  }

  if (loading) {
    return <div className='flex items-center justify-center h-full'><div className='spinner'></div></div>
  }

  const positions = portfolio?.positions || []

  return (
    <div className='p-6 space-y-6'>
      <div className='flex justify-between items-center'>
        <div>
          <h1 className='text-3xl font-bold'>{getViewTitle(activeView)}</h1>
          <p className='text-sm text-gray-400 mt-1'>Добро пожаловать, {user?.username || 'trader'}</p>
        </div>
        <div className='flex space-x-3'>
          <button className='btn btn-secondary' onClick={fetchPortfolio}>🔄 Обновить</button>
          <button
            className={`btn ${botStatus === 'running' ? 'btn-danger' : 'btn-success'}`}
            onClick={handleBotToggle}
          >
            {botStatus === 'running' ? '⏹ Остановить Бота' : '▶ Запустить Бота'}
          </button>
        </div>
      </div>

      {activeView === 'dashboard' && (
        <>
          <div className='grid grid-cols-4 gap-4'>
            <StatCard
              title='Общая стоимость'
              value={`$${portfolio?.total_value?.toFixed(2) || '0.00'}`}
              icon='📊'
              change='+2.5%'
            />
            <StatCard
              title='Наличные'
              value={`$${portfolio?.cash?.toFixed(2) || '0.00'}`}
              icon='💰'
            />
            <StatCard
              title='Позиции'
              value={positions.length}
              icon='📈'
            />
            <StatCard
              title='Статус Бота'
              value={botStatus === 'running' ? '🟢 Работает' : '🔴 Остановлен'}
              icon='🤖'
            />
          </div>

          <div className='grid grid-cols-3 gap-6'>
            <div className='col-span-2'>
              <div className='card'>
                <div className='card-header'>Цены акций</div>
                <ChartComponent />
              </div>
            </div>

            <div className='space-y-6'>
              <BotStatus status={botStatus} />
              <Portfolio positions={positions} />
            </div>
          </div>
        </>
      )}

      {activeView === 'portfolio' && <PortfolioSection portfolio={portfolio} positions={positions} />}

      {activeView === 'bot' && <BotSection botStatus={botStatus} onToggle={handleBotToggle} trades={trades} />}

      {activeView === 'charts' && (
        <div className='card'>
          <div className='card-header'>📈 Графики</div>
          <ChartComponent />
        </div>
      )}

      {activeView === 'trades' && <TradesSection trades={trades} />}

      {activeView === 'settings' && <SettingsSection onNavigate={onNavigate} />}
    </div>
  )
}

function PortfolioSection({ portfolio, positions }) {
  return (
    <>
      <div className='grid grid-cols-3 gap-4'>
        <StatCard title='Общая стоимость' value={`$${portfolio?.total_value?.toFixed(2) || '0.00'}`} icon='📊' />
        <StatCard title='Наличные' value={`$${portfolio?.cash?.toFixed(2) || '0.00'}`} icon='💰' />
        <StatCard title='Инструменты' value={positions.length} icon='📦' />
      </div>
      <Portfolio positions={positions} />
    </>
  )
}

function BotSection({ botStatus, onToggle, trades }) {
  return (
    <div className='grid grid-cols-3 gap-6'>
      <BotStatus status={botStatus} />
      <div className='card col-span-2'>
        <div className='card-header'>Управление ботом</div>
        <div className='space-y-4'>
          <p className='text-gray-400'>
            Здесь можно быстро проверить состояние торгового бота и запустить или остановить его.
          </p>
          <button
            className={`btn ${botStatus === 'running' ? 'btn-danger' : 'btn-success'}`}
            onClick={onToggle}
          >
            {botStatus === 'running' ? '⏹ Остановить Бота' : '▶ Запустить Бота'}
          </button>
          <p className='text-sm text-gray-500'>Всего сделок в истории: {trades.length}</p>
        </div>
      </div>
    </div>
  )
}

function TradesSection({ trades }) {
  return (
    <div className='card'>
      <div className='card-header'>📋 История сделок</div>
      <div className='overflow-x-auto'>
        <table>
          <thead>
            <tr>
              <th>Дата</th>
              <th>Тикер</th>
              <th>Операция</th>
              <th>Количество</th>
              <th>Цена</th>
              <th>Статус</th>
            </tr>
          </thead>
          <tbody>
            {trades.map(trade => (
              <tr key={trade.id}>
                <td>{new Date(trade.timestamp).toLocaleDateString('ru-RU')}</td>
                <td className='font-semibold'>{trade.ticker}</td>
                <td>
                  <span className={`badge ${trade.operation === 'BUY' ? 'badge-success' : 'badge-danger'}`}>
                    {trade.operation === 'BUY' ? '🔼 Покупка' : '🔽 Продажа'}
                  </span>
                </td>
                <td>{trade.quantity}</td>
                <td>${trade.price.toFixed(2)}</td>
                <td>
                  <span className={`badge ${trade.bot_initiated ? 'badge-info' : 'badge-warning'}`}>
                    {trade.bot_initiated ? 'Бот' : 'Ручная'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {trades.length === 0 && (
          <p className='text-center text-gray-500 py-8'>Нет сделок</p>
        )}
      </div>
    </div>
  )
}

function SettingsSection({ onNavigate }) {
  return (
    <div className='card space-y-4'>
      <div className='card-header'>⚙️ Настройки</div>
      <p className='text-gray-400'>
        Раздел для будущих пользовательских настроек. Пока отсюда можно быстро перейти к ключевым экранам.
      </p>
      <div className='flex gap-3'>
        <button className='btn btn-secondary' onClick={() => onNavigate('dashboard')}>На Dashboard</button>
        <button className='btn btn-secondary' onClick={() => onNavigate('portfolio')}>Открыть Портфель</button>
      </div>
    </div>
  )
}

function getViewTitle(activeView) {
  const titles = {
    dashboard: 'Dashboard',
    portfolio: 'Портфель',
    bot: 'Статус Бота',
    charts: 'Графики',
    trades: 'Сделки',
    settings: 'Настройки',
  }

  return titles[activeView] || 'Dashboard'
}

function StatCard({ title, value, icon, change }) {
  return (
    <div className='card'>
      <div className='flex justify-between items-start'>
        <div>
          <p className='text-gray-400 text-sm'>{title}</p>
          <p className='text-2xl font-bold mt-2'>{value}</p>
          {change && <p className='text-green-400 text-xs mt-1'>{change}</p>}
        </div>
        <span className='text-3xl'>{icon}</span>
      </div>
    </div>
  )
}
