import { Sequelize } from 'sequelize'
import { config } from './env.js'

// Используем SQLite для разработки, если PostgreSQL недоступен
const isPostgresAvailable = config.database.url && config.database.url.includes('postgresql')

const sequelize = isPostgresAvailable
  ? new Sequelize(config.database.url, {
      dialect: 'postgres',
      logging: false,
      pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000,
      },
    })
  : new Sequelize({
      dialect: 'sqlite',
      storage: './database.sqlite',
      logging: false,
    })

export default sequelize
