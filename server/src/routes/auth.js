import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { config } from '../config/env.js'
import { User, Portfolio } from '../models/index.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()

// Регистрация
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body

    // Проверка существующего пользователя
    const existingUser = await User.findOne({ where: { email } })
    if (existingUser) {
      return res.status(409).json({ message: 'User already exists' })
    }

    // Хеширование пароля
    const hashedPassword = await bcrypt.hash(password, 10)

    // Создание пользователя
    const user = await User.create({
      username,
      email,
      password_hash: hashedPassword,
    })

    // Создание портфеля
    await Portfolio.create({
      user_id: user.id,
      cash: 100000, // Начальный баланс
      total_value: 100000,
    })

    // Генерация токена
    const token = jwt.sign(
      { id: user.id, email: user.email },
      config.jwt.secret,
      { expiresIn: config.jwt.expiration }
    )

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      }
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Вход
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    const user = await User.findOne({ where: { email } })
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' })
    }

    // Проверка пароля
    const isValidPassword = await bcrypt.compare(password, user.password_hash)
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid credentials' })
    }

    // Генерация токена
    const token = jwt.sign(
      { id: user.id, email: user.email },
      config.jwt.secret,
      { expiresIn: config.jwt.expiration }
    )

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      }
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Получить текущего пользователя
router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password_hash'] }
    })

    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    res.json(user)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Обновить профиль пользователя
router.put('/me', protect, async (req, res) => {
  try {
    const { username, email, tinkoff_token } = req.body

    const user = await User.findByPk(req.user.id)
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    // Обновление полей
    if (username) user.username = username
    if (email) user.email = email
    if (tinkoff_token !== undefined) user.tinkoff_token = tinkoff_token

    await user.save()

    res.json({
      message: 'Profile updated successfully',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        tinkoff_token: user.tinkoff_token ? '***' + user.tinkoff_token.slice(-4) : null, // Маскировка токена
      }
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Выход
router.post('/logout', protect, (req, res) => {
  // Токен удаляется на клиенте
  res.json({ message: 'Logout successful' })
})

export default router
