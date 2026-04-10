import { config } from '../config/env.js'
import logger from '../config/logger.js'
import { emitToUser } from '../config/ws.js'
import TinkoffService from './tinkoffService.js'
import { User } from '../models/index.js'
import { BotNotification, BotLog, Trade } from '../models/index.js'

class BotService {
  constructor() {
    this.isRunning = false
    this.interval = null
    this.userBots = new Map() // Отслеживание ботов для каждого пользователя
  }

  async start(userId, accountId) {
    if (this.userBots.has(userId)) {
      logger.warn(`Bot already running for user ${userId}`)
      return false
    }

    // Получение пользователя и его токена
    const user = await User.findByPk(userId)
    if (!user || !user.tinkoff_token) {
      throw new Error('Tinkoff token not configured for user')
    }

    const tinkoffService = new TinkoffService(user.tinkoff_token)

    logger.info(`Starting bot for user ${userId}`)
    this.isRunning = true

    try {
      // Запуск интервала для анализа и торговли
      this.userBots.set(userId, {
        accountId,
        running: true,
        lastTradeTime: Date.now(),
        tradesCount: 0,
        tinkoffService, // Сохраняем экземпляр сервиса
      })

      this.scheduleAnalysis(userId, accountId)
      
      // Отправка уведомления
      this.sendNotification(userId, 'BOT_STARTED', 'Бот запущен успешно', { accountId })

      emitToUser(userId, 'bot-action', {
        action: 'BOT_STARTED',
        message: 'Бот начал работу',
        timestamp: new Date(),
      })

      return true
    } catch (error) {
      logger.error(`Failed to start bot for user ${userId}:`, error)
      this.userBots.delete(userId)
      return false
    }
  }

  async stop(userId) {
    logger.info(`Stopping bot for user ${userId}`)
    
    if (this.userBots.has(userId)) {
      const botData = this.userBots.get(userId)
      botData.running = false
      this.userBots.delete(userId)
    }

    this.sendNotification(userId, 'BOT_STOPPED', 'Бот остановлен', {})
    
    emitToUser(userId, 'bot-action', {
      action: 'BOT_STOPPED',
      message: 'Бот остановлен пользователем',
      timestamp: new Date(),
    })

    return true
  }

  scheduleAnalysis(userId, accountId) {
    const botInterval = setInterval(async () => {
      if (!this.userBots.has(userId)) {
        clearInterval(botInterval)
        return
      }

      const botData = this.userBots.get(userId)
      if (!botData.running) {
        clearInterval(botInterval)
        return
      }

      try {
        await this.analyzePrices(userId, accountId, botData.tinkoffService)
      } catch (error) {
        logger.error(`Error in bot analysis for user ${userId}:`, error)
        this.sendNotification(userId, 'BOT_ERROR', `Ошибка: ${error.message}`, { error: error.toString() })
      }
    }, config.bot.updateInterval)
  }

  async analyzePrices(userId, accountId, tinkoffService) {
    try {
      // Получение портфеля
      const portfolio = await tinkoffService.getPortfolio(accountId)
      
      // Логирование действия
      await BotLog.create({
        user_id: userId,
        action: 'Portfolio analyzed',
        status: 'SUCCESS',
        metadata: {
          accountId,
          positionsCount: portfolio?.positions?.length || 0
        }
      })

      // Отправка обновления портфеля
      emitToUser(userId, 'portfolio-update', {
        totalValue: portfolio?.totalAmountPortfolio?.value || 0,
        cash: portfolio?.cash?.value || 0,
        positions: portfolio?.positions || [],
        timestamp: new Date(),
      })

      // Анализ каждой позиции
      for (const position of portfolio?.positions || []) {
        await this.analyzeTicker(userId, position.figi, position.ticker, accountId, tinkoffService)
      }

    } catch (error) {
      logger.error('Error analyzing prices:', error)
      throw error
    }
  }

  async analyzeTicker(userId, figi, ticker, accountId, tinkoffService) {
    try {
      // Получение текущей цены
      const priceData = await tinkoffService.getLastPrice(figi)

      // Отправление обновления цены
      emitToUser(userId, 'price-update', {
        ticker,
        figi,
        price: priceData?.price?.units,
        change: priceData?.priceChange?.value || 0,
        timestamp: new Date(),
      })

      // Простая стратегия: если цена упала на 5%, покупаем; если выросла на 5%, продаем
      // (В реальности нужна более сложная логика)
      
      logger.debug(`Price update for ${ticker}: ${priceData?.price?.units}`)
    } catch (error) {
      logger.error(`Error analyzing ticker ${ticker}:`, error)
    }
  }

  async executeTrade(userId, accountId, ticker, operation, quantity, tinkoffService) {
    try {
      // Поиск инструмента
      const instrument = await tinkoffService.findInstrument(ticker)
      if (!instrument) {
        this.sendNotification(userId, 'TRADE_FAILED', `Инструмент ${ticker} не найден`, {})
        return null
      }

      // Выполнение ордера
      const order = await tinkoffService.postOrder(
        accountId,
        instrument.figi,
        quantity,
        operation === 'BUY' ? 'ORDER_DIRECTION_BUY' : 'ORDER_DIRECTION_SELL'
      )

      // Сохранение сделки
      const trade = await Trade.create({
        user_id: userId,
        ticker,
        figi: instrument.figi,
        operation,
        quantity,
        price: order?.executedPrice?.units || 0,
        commission: order?.commission?.value || 0,
        bot_initiated: true,
        order_id: order?.orderId
      })

      // Отправка уведомления
      const action = operation === 'BUY' ? '🟢 Покупка' : '🔴 Продажа'
      this.sendNotification(userId, operation, `${action} ${quantity} ${ticker} по $${order?.executedPrice?.units}`, {
        orderId: order?.orderId,
        quantity,
        price: order?.executedPrice?.units
      })

      emitToUser(userId, 'bot-action', {
        action: operation,
        message: `${action} ${quantity} акций ${ticker}`,
        ticker,
        quantity,
        price: order?.executedPrice?.units,
        timestamp: new Date(),
      })

      return trade
    } catch (error) {
      logger.error(`Failed to execute trade for user ${userId}:`, error)
      this.sendNotification(userId, 'TRADE_ERROR', `Ошибка сделки: ${error.message}`, {})
      return null
    }
  }

  async sendNotification(userId, action, message, details) {
    try {
      await BotNotification.create({
        user_id: userId,
        action,
        message,
        details,
        read: false
      })

      // Отправка через WebSocket
      emitToUser(userId, 'notification', {
        action,
        message,
        details,
        timestamp: new Date(),
      })
    } catch (error) {
      logger.error('Failed to send notification:', error)
    }
  }

  isUserBotRunning(userId) {
    return this.userBots.has(userId) && this.userBots.get(userId).running
  }

  getUserBotStatus(userId) {
    if (!this.userBots.has(userId)) {
      return { status: 'stopped', running: false }
    }

    const botData = this.userBots.get(userId)
    return {
      status: botData.running ? 'running' : 'stopped',
      running: botData.running,
      tradesCount: botData.tradesCount,
      lastTradeTime: botData.lastTradeTime,
    }
  }
}

export default new BotService()
