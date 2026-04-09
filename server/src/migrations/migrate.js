import sequelize from '../config/database.js'
import logger from '../config/logger.js'

export async function migrate() {
  try {
    logger.info('Running database migrations...')

    // Проверка подключения
    await sequelize.authenticate()
    logger.info('✅ Database connected successfully')

    // SQLite часто падает на alter из-за пересоздания таблиц с FK.
    // Для локальной разработки достаточно безопасной sync без alter.
    const syncOptions = sequelize.getDialect() === 'sqlite'
      ? {}
      : { alter: true }

    await sequelize.sync(syncOptions)
    logger.info('✅ Database synchronized')

    console.log('✅ Миграции успешно завершены')
  } catch (error) {
    logger.error('Migration error:', error)
    process.exit(1)
  }
}

// Запуск миграций если это прямой запуск
if (import.meta.url === `file://${process.argv[1]}`) {
  migrate()
}

export default migrate
