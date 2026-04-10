import express from 'express'
import cors from 'cors'
import compression from 'compression'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import { createServer } from 'http'
import { config } from './config/env.js'
import { initWebSocket } from './config/ws.js'
import logger from './config/logger.js'
import sequelize from './config/database.js'
import migrate from './migrations/migrate.js'
import { protect, errorHandler } from './middleware/auth.js'

// Routes
import authRoutes from './routes/auth.js'
import portfolioRoutes from './routes/portfolio.js'
import tradesRoutes from './routes/trades.js'
import botRoutes from './routes/bot.js'
import settingsRoutes from './routes/settings.js'

const app = express()

const allowedOrigins = config.cors.origin

// Middleware
app.use(helmet())
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true)
    }

    return callback(new Error(`CORS blocked for origin: ${origin}`))
  },
}))
app.use(compression())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ limit: '10mb', extended: true }))

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 100, // лимит 100 запросов за окно времени
})
app.use('/api/', limiter)

// Логирование запросов
app.use((req, res, next) => {
  logger.debug(`${req.method} ${req.path}`)
  next()
})

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() })
})

// API Routes
app.use('/api/auth', authRoutes)
app.use('/api/portfolio', protect, portfolioRoutes)
app.use('/api/trades', protect, tradesRoutes)
app.use('/api/bot', protect, botRoutes)
app.use('/api/settings', protect, settingsRoutes)

// Error handler
app.use(errorHandler)

// 404
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' })
})

// Инициализация сервера
async function startServer() {
  try {
    // Проверка подключения к БД
    await sequelize.authenticate()
    logger.info('✅ Database connected')

    // Запуск миграций
    await migrate()

    // Создание HTTP сервера
    const httpServer = createServer(app)

    // Инициализация WebSocket
    initWebSocket(httpServer)
    logger.info('✅ WebSocket initialized')

    // Запуск сервера
    httpServer.listen(config.port, () => {
      logger.info(`✅ Server running on port ${config.port}`)
      logger.info(`📊 Environment: ${config.env}`)
      logger.info(`📱 WebSocket on port ${config.wsPort}`)
    })

  } catch (error) {
    logger.error('Failed to start server:', error)
    process.exit(1)
  }
}

// Запуск
startServer()

export default app
