import 'dotenv/config'

const corsOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:5174')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: process.env.PORT || 5000,
  wsPort: process.env.WS_PORT || 5001,

  // Database
  database: {
    url: process.env.DATABASE_URL,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    name: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  },

  // JWT
  jwt: {
    secret: process.env.JWT_SECRET,
    expiration: process.env.JWT_EXPIRATION || '7d',
  },

  // Tinkoff
  tinkoff: {
    token: process.env.TINKOFF_SANDBOX_TOKEN,
    apiUrl: process.env.TINKOFF_API_URL,
    apiVersion: process.env.TINKOFF_API_VERSION || 'v1',
  },

  // Bot
  bot: {
    enabled: process.env.BOT_ENABLED === 'true',
    updateInterval: parseInt(process.env.BOT_UPDATE_INTERVAL) || 60000,
    maxTradesPerDay: parseInt(process.env.BOT_MAX_TRADES_PER_DAY) || 10,
  },

  // CORS
  cors: {
    origin: corsOrigins,
  },

  // Logging
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    file: process.env.LOG_FILE || 'logs/app.log',
  },
}

export default config
