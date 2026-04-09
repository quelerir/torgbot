import express from 'express'
import { BotNotification, BotLog } from '../models/index.js'
import { protect } from '../middleware/auth.js'
import botService from '../services/botService.js'

const router = express.Router()

// Получить статус бота
router.get('/status', protect, (req, res) => {
  try {
    const status = botService.getUserBotStatus(req.user.id)
    res.json(status)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Запустить бота
router.post('/start', protect, async (req, res) => {
  try {
    const { accountId } = req.body

    if (!accountId) {
      return res.status(400).json({ message: 'Account ID required' })
    }

    const success = await botService.start(req.user.id, accountId)

    res.json({
      message: success ? 'Bot started' : 'Bot already running',
      success
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Остановить бота
router.post('/stop', protect, async (req, res) => {
  try {
    const success = await botService.stop(req.user.id)
    res.json({ message: 'Bot stopped', success })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Получить историю действий бота
router.get('/history', protect, async (req, res) => {
  try {
    const logs = await BotLog.findAll({
      where: { user_id: req.user.id },
      order: [['created_at', 'DESC']],
      limit: 100
    })

    res.json(logs)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Получить уведомления
router.get('/notifications', protect, async (req, res) => {
  try {
    const notifications = await BotNotification.findAll({
      where: { user_id: req.user.id },
      order: [['created_at', 'DESC']],
      limit: 50
    })

    res.json(notifications)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Отметить уведомление как прочитанное
router.put('/notifications/:id/read', protect, async (req, res) => {
  try {
    const notification = await BotNotification.findByPk(req.params.id)

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' })
    }

    await notification.update({ read: true })
    res.json(notification)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

export default router
