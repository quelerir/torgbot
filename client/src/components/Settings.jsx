import React, { useState } from 'react'

export default function Settings({ onNavigate }) {
  const [tinkoffToken, setTinkoffToken] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSaveToken = async () => {
    if (!tinkoffToken.trim()) {
      setMessage('Пожалуйста, введите токен')
      return
    }

    setLoading(true)
    try {
      // Отправляем токен на сервер для тестирования
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/settings/test-tinkoff-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ token: tinkoffToken })
      })

      const data = await res.json()

      if (res.ok) {
        setMessage('Токен успешно протестирован!')
        // Сохраняем токен локально для использования в будущем
        localStorage.setItem('tinkoffSandboxToken', tinkoffToken)
        
        // Сохраняем токен на сервере
        try {
          const saveRes = await fetch(`${import.meta.env.VITE_API_URL}/api/settings/save-tinkoff-token`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({ token: tinkoffToken })
          })
          
          if (saveRes.ok) {
            setMessage('Токен успешно сохранен!')
          } else {
            setMessage('Токен протестирован, но не удалось сохранить на сервере')
          }
        } catch (saveError) {
          console.error('Save token error:', saveError)
          setMessage('Токен протестирован, но ошибка при сохранении на сервере')
        }
      } else {
        setMessage(`Ошибка: ${data.message}`)
      }
    } catch (error) {
      setMessage('Ошибка подключения к серверу')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6">Настройки</h2>

      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">Токен Tinkoff Sandbox</h3>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Введите ваш токен sandbox от Tinkoff Invest API
          </label>
          <input
            type="password"
            value={tinkoffToken}
            onChange={(e) => setTinkoffToken(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="t.XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
          />
        </div>

        <button
          onClick={handleSaveToken}
          disabled={loading}
          className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white px-4 py-2 rounded-md transition-colors"
        >
          {loading ? 'Тестирование...' : 'Протестировать токен'}
        </button>

        {message && (
          <div className={`mt-4 p-3 rounded-md ${
            message.includes('Ошибка') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
          }`}>
            {message}
          </div>
        )}

        <div className="mt-4 text-sm text-gray-600">
          <p>Как получить токен sandbox:</p>
          <ol className="list-decimal list-inside mt-2 space-y-1">
            <li>Перейдите на <a href="https://www.tinkoff.ru/invest/" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">сайт Tinkoff Invest</a></li>
            <li>Зарегистрируйтесь или войдите в аккаунт</li>
            <li>Перейдите в раздел "Настройки" → "Токены для разработчиков"</li>
            <li>Создайте новый токен для sandbox</li>
            <li>Скопируйте токен и вставьте выше</li>
          </ol>
        </div>
      </div>
    </div>
  )
}