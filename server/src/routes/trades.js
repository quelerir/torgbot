import express from 'express'
import { Trade } from '../models/index.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()

// Получить все сделки
router.get('/', protect, async (req, res) => {
  try {
    const trades = await Trade.findAll({
      where: { user_id: req.user.id },
      order: [['created_at', 'DESC']],
      limit: 50
    })

    res.json(trades)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Получить сделку по ID
router.get('/:id', protect, async (req, res) => {
  try {
    const trade = await Trade.findOne({
      where: { id: req.params.id, user_id: req.user.id }
    })

    if (!trade) {
      return res.status(404).json({ message: 'Trade not found' })
    }

    res.json(trade)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Создать новую сделку (ручная торговля)
router.post('/', protect, async (req, res) => {
  try {
    const { ticker, figi, operation, quantity, price } = req.body

    const trade = await Trade.create({
      user_id: req.user.id,
      ticker,
      figi,
      operation,
      quantity,
      price,
      bot_initiated: false
    })

    res.status(201).json(trade)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

export default router
