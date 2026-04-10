import express from 'express'
import { Portfolio, Position } from '../models/index.js'
import { protect } from '../middleware/auth.js'
import TinkoffService from '../services/tinkoffService.js'

const router = express.Router()

// Получить портфель
router.get('/', protect, async (req, res) => {
  try {
    const portfolio = await Portfolio.findOne({
      where: { user_id: req.user.id },
      include: {
        model: Position,
        required: false
      }
    })

    if (!portfolio) {
      return res.status(404).json({ message: 'Portfolio not found' })
    }

    res.json(portfolio)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Получить позиции
router.get('/positions', protect, async (req, res) => {
  try {
    const portfolio = await Portfolio.findOne({
      where: { user_id: req.user.id }
    })

    if (!portfolio) {
      return res.status(404).json({ message: 'Portfolio not found' })
    }

    const positions = await Position.findAll({
      where: { portfolio_id: portfolio.id }
    })

    res.json(positions)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Обновить портфель из API
router.post('/update', protect, async (req, res) => {
  try {
    const user = req.user
    const { accountId } = req.body

    if (!user.tinkoff_token) {
      return res.status(400).json({ message: 'Tinkoff token not set' })
    }

    const tinkoffService = new TinkoffService(user.tinkoff_token)

    // Получение портфеля из Tinkoff API
    const tinkoffPortfolio = await tinkoffService.getPortfolio(accountId)

    // Обновление портфеля
    const portfolio = await Portfolio.findOne({
      where: { user_id: req.user.id }
    })

    await portfolio.update({
      total_value: tinkoffPortfolio.totalAmountPortfolio?.value || 0,
      cash: tinkoffPortfolio.cash?.value || 0,
    })

    // Обновление позиций
    for (const tinkoffPosition of tinkoffPortfolio.positions || []) {
      await Position.findOrCreate({
        where: {
          portfolio_id: portfolio.id,
          figi: tinkoffPosition.figi
        },
        defaults: {
          ticker: tinkoffPosition.ticker,
          name: tinkoffPosition.name,
          quantity: tinkoffPosition.quantity.units,
          current_price: tinkoffPosition.currentPrice?.units || 0,
        }
      })
    }

    res.json({ message: 'Portfolio updated', portfolio })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

export default router
