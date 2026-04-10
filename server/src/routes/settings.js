import express from 'express'
import axios from 'axios'
import { protect } from '../middleware/auth.js'
import { config } from '../config/env.js'

const router = express.Router()

// Тестирование токена Tinkoff
router.post('/test-tinkoff-token', protect, async (req, res) => {
  try {
    const { token } = req.body

    if (!token) {
      return res.status(400).json({ message: 'Token is required' })
    }

    // Создаем временный клиент с тестовым токеном
    const testClient = axios.create({
      baseURL: config.tinkoff.apiUrl,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    })

    // Пробуем получить аккаунты для проверки токена
    const response = await testClient.get('users/accounts')
    
    // Если запрос успешен (200-299), токен валидный
    if (response.status >= 200 && response.status < 300) {
      const accounts = response.data?.accounts || []
      res.json({
        message: 'Token is valid',
        accounts: accounts.length
      })
    } else {
      res.status(400).json({ message: 'Invalid token' })
    }
  } catch (error) {
    console.error('Token test error:', error)
    // Если ошибка авторизации (401/403), токен невалидный
    if (error.response?.status === 401 || error.response?.status === 403) {
      res.status(400).json({ message: 'Invalid token' })
    } else {
      res.status(400).json({
        message: 'Token test failed',
        error: error.message
      })
    }
  }
})

// Сохранение токена Tinkoff в БД
router.post('/save-tinkoff-token', protect, async (req, res) => {
  try {
    const { token } = req.body

    if (!token) {
      return res.status(400).json({ message: 'Token is required' })
    }

    // Сохраняем токен в БД для пользователя
    await req.user.update({ tinkoff_token: token })

    res.json({ message: 'Token saved successfully' })
  } catch (error) {
    console.error('Save token error:', error)
    res.status(500).json({ message: 'Failed to save token' })
  }
})