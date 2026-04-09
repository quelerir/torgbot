# 📈 TorgBot - Инвестиционный Сайт с Ботом Для Торговли

![Node.js](https://img.shields.io/badge/Node.js-18%2B-green)
![React](https://img.shields.io/badge/React-18%2B-blue)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14%2B-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)

Полнофункциональный веб-сайт для инвестирования с интегрированным ботом, который торгует на платформе Тинькофф Инвестиции (Sandbox). Приложение позволяет отслеживать действия бота в реальном времени через WebSocket, просматривать графики цен через ECharts и управлять инвестиционным портфелем.

## 🚀 Возможности

✅ **Аутентификация и Управление Пользователями**
- Безопасная регистрация/вход пользователей
- JWT токены для авторизации
- Профиль пользователя и настройки

✅ **Интеграция с Тинькофф API (Sandbox)**
- Подключение к Tinkoff Investments Sandbox
- Получение данных котировок в реальном времени
- Выполнение торговых операций (買/Продажа)
- Просмотр портфеля и позиций

✅ **Торговый Бот**
- Автоматические торговые стратегии
- Мониторинг портфеля в реальном времени
- История торговых операций
- Логирование действий бота

✅ **Визуализация и Аналитика**
- Интерактивные графики цен (ECharts)
- Диаграммы портфеля
- Технические индикаторы
- История сделок

✅ **Real-Time Уведомления**
- WebSocket подключение для live-обновлений
- Уведомления о действиях бота
- Алерты о движениях цен
- Система лога событий

## 📋 Требования

### Backend
- **Node.js** 18+ (LTS)
- **PostgreSQL** 14+
- **npm** или **yarn**

### Frontend
- **Node.js** 18+
- **npm** или **yarn**
- Современный браузер (Chrome, Firefox, Safari, Edge)

## 🛠️ Установка и Запуск

### 1️⃣ Клонирование и Подготовка

```bash
cd /path/to/torgbot
npm install
```

### 2️⃣ Запуск Backend

```bash
cd server

# Установка зависимостей
npm install

# Создание файла .env
cp .env.example .env

# Настройка переменных окружения в .env файле
# - DATABASE_URL=postgresql://user:password@localhost:5432/torgbot
# - TINKOFF_TOKEN=your_sandbox_token
# - JWT_SECRET=your_secret_key

# Миграции БД
npm run migrate

# Запуск сервера
npm run dev
```

Сервер запустится на `http://localhost:5000`

### 3️⃣ Запуск Frontend

```bash
cd client

# Установка зависимостей
npm install

# Запуск Vite dev сервера
npm run dev
```

Приложение откроется на `http://localhost:5173`

### 4️⃣ Запуск в Production

**Backend:**
```bash
cd server
npm run build
npm start
```

**Frontend:**
```bash
cd client
npm run build
# Файлы в dist/ готовы к развертыванию
```

## 🏗️ Архитектура Проекта

```
torgbot/
├── client/                    # React + Vite фронтенд
│   ├── src/
│   │   ├── components/       # React компоненты
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Chart.jsx
│   │   │   ├── Notifications.jsx
│   │   │   ├── Portfolio.jsx
│   │   │   └── BotStatus.jsx
│   │   ├── pages/            # Страницы
│   │   ├── hooks/            # Custom hooks
│   │   ├── services/         # API сервисы
│   │   ├── store/            # State management
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── public/
│   └── package.json
│
├── server/                    # Node.js + Express бэкенд
│   ├── src/
│   │   ├── routes/           # API маршруты
│   │   │   ├── auth.js
│   │   │   ├── portfolio.js
│   │   │   ├── bot.js
│   │   │   └── trades.js
│   │   ├── controllers/      # Бизнес-логика
│   │   ├── models/           # БД модели (Sequelize)
│   │   │   ├── User.js
│   │   │   ├── Trade.js
│   │   │   ├── Portfolio.js
│   │   │   └── BotNotification.js
│   │   ├── services/         # Сервисы
│   │   │   ├── tinkoffService.js    # Integrация Tinkoff API
│   │   │   ├── botService.js        # Логика торгового бота
│   │   │   └── wsService.js         # WebSocket сервис
│   │   ├── config/           # Конфигурация
│   │   │   ├── database.js
│   │   │   ├── env.js
│   │   │   └── ws.js
│   │   ├── middleware/       # Express middleware
│   │   └── app.js           # Точка входа
│   ├── migrations/          # DB миграции
│   ├── .env.example
│   └── package.json
│
└── README.md                 # Этот файл
```

## 🔐 Переменные Окружения

### Backend (.env)

```env
# Сервер
PORT=5000
NODE_ENV=development

# База Данных
DATABASE_URL=postgresql://username:password@localhost:5432/torgbot

# Тинькофф API
TINKOFF_SANDBOX_TOKEN=your_sandbox_token_here
TINKOFF_API_URL=https://sandbox-invest-public-api.tinkoff.ru/rest/secure/

# JWT
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRATION=7d

# WebSocket
WS_PORT=5001

# Logging
LOG_LEVEL=debug

# Бот стратегия
BOT_UPDATE_INTERVAL=60000  # 1 минута
BOT_ENABLED=true
```

### Frontend (.env.local)

```env
VITE_API_URL=http://localhost:5000
VITE_WS_URL=ws://localhost:5001
```

## 💾 База Данных

### Схема БД

```sql
-- Пользователи
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(255) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  tinkoff_token VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Портфель пользователя
CREATE TABLE portfolios (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  cash DECIMAL(15,2) DEFAULT 0,
  total_value DECIMAL(15,2) DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Позиции в портфеле
CREATE TABLE positions (
  id SERIAL PRIMARY KEY,
  portfolio_id INTEGER REFERENCES portfolios(id),
  figi VARCHAR(50),  -- FIGI Tinkoff securities
  ticker VARCHAR(20),
  name VARCHAR(255),
  quantity INTEGER,
  average_price DECIMAL(15,2),
  current_price DECIMAL(15,2),
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- История сделок
CREATE TABLE trades (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  ticker VARCHAR(20),
  figi VARCHAR(50),
  operation VARCHAR(10),  -- BUY or SELL
  quantity INTEGER,
  price DECIMAL(15,2),
  commission DECIMAL(10,2),
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  bot_initiated BOOLEAN DEFAULT false
);

-- Уведомления от Бота
CREATE TABLE bot_notifications (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  message TEXT,
  action VARCHAR(50),  -- BUY, SELL, MONITOR, ALERT
  details JSONB,
  read BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Статистика Бота
CREATE TABLE bot_logs (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  action TEXT,
  status VARCHAR(20),  -- SUCCESS, FAILED, PENDING
  metadata JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 📱 API Endpoints

### Аутентификация

```
POST   /api/auth/register           - Регистрация
POST   /api/auth/login              - Вход
POST   /api/auth/logout             - Выход
GET    /api/auth/me                 - Текущий пользователь
POST   /api/auth/refresh-token      - Обновление токена
```

### Портфель

```
GET    /api/portfolio               - Получить портфель
GET    /api/portfolio/positions     - Список позиций
POST   /api/portfolio/update        - Обновить портфель
```

### Бот

```
GET    /api/bot/status              - Статус бота
POST   /api/bot/start               - Запустить бота
POST   /api/bot/stop                - Остановить бота
GET    /api/bot/history             - История действий
POST   /api/bot/strategy             - Установить стратегию
```

### Сделки

```
GET    /api/trades                  - История сделок
POST   /api/trades                  - Создать сделку
GET    /api/trades/:id              - Детали сделки
```

### Уведомления

```
GET    /api/notifications           - Получить уведомления
GET    /api/notifications/unread    - Непрочитанные
PUT    /api/notifications/:id/read  - Отметить как прочитанное
```

## 🔌 WebSocket События

### Подключение Client → Server

```javascript
// Переменные для отслеживания состояния
socket.on('price-update', (data) => {
  // { ticker, price, change, timestamp }
});

socket.on('bot-action', (data) => {
  // { botId, action, ticker, quantity, price, status, timestamp }
});

socket.on('portfolio-update', (data) => {
  // { totalValue, cash, positions }
});

socket.on('notification', (data) => {
  // { id, message, type, action }
});
```

## 🤖 Торговый Бот

### Как это работает

1. **Инициализация**: Бот подключается к Тинькофф API с использованием Sandbox токена
2. **Мониторинг**: Каждый интервал проверяет цены ценных бумаг
3. **Анализ**: Применяет торговую стратегию (RSI, MA, и т.д.)
4. **Решения**: Генерирует сигналы на покупку/продажу
5. **Исполнение**: Отправляет ордера в API (в sandbox режиме)
6. **Уведомления**: Отправляет WebSocket события с информацией о действии

### Стратегии (в разработке)

- Simple Moving Average (SMA)
- Relative Strength Index (RSI)
- Mean Reversion
- Momentum Trading

## 🎨 UI Компоненты

| Компонент | Назначение |
|-----------|-----------|
| Dashboard | Главная страница с обзором портфеля |
| Chart | Graph с ценами (ECharts) |
| BotStatus | Индикатор статуса бота |
| Notifications | Center уведомлений |
| Portfolio | Таблица позиций |
| TradeHistory | История сделок |
| SettingsPanel | Настройки бота и стратегий |

## 📊 Рекомендуемые Инструменты

### Разработка

- **VSCode** - IDE
- **Postman** - Тестирование API
- **pgAdmin** - Управление БД
- **Redis** - Кэширование (опционально)

### Мониторинг

- **PM2** - Process manager для Node.js
- **New Relic** - Application Performance Monitoring

## 🚨 Важные Замечания

⚠️ **Sandbox Mode**: Приложение работает в sandbox режиме Тинькофф, поэтому реальные деньги не торгуются

⚠️ **API Rate Limits**: Тинькофф API имеет ограничения на количество запросов. Убедитесь, что бот не делает слишком частые запросы

⚠️ **Безопасность**: 
- Никогда не коммитьте .env файлы
- Всегда используйте HTTPS в production
- Регулярно ротируйте JWT ключи
- Сохраняйте Tinkoff токены в безопасности

⚠️ **Тестирование**: Перед запуском в production, тщательно протестируйте стратегии на исторических данных

## 🐛 Troubleshooting

### Проблема: "Cannot connect to database"
```bash
# Проверьте, что PostgreSQL запущен
sudo service postgresql status

# Проверьте DATABASE_URL в .env
# Убедитесь, что база данных создана
createdb torgbot
```

### Проблема: "WebSocket connection failed"
```bash
# Проверьте, что WS_PORT не занят
lsof -i :5001

# Перезагрузите сервер
npm run dev
```

### Проблема: "Tinkoff API authentication failed"
```
- Проверьте TINKOFF_SANDBOX_TOKEN в .env
- Убедитесь, что вы используете sandbox токен, а не production
- Проверьте, что токен не истёк
```

## 📚 Полезные Ссылки

- [Tinkoff API Docs](https://tinkoff.github.io/investAPI/)
- [React Docs](https://react.dev)
- [Vite Docs](https://vitejs.dev)
- [Express.js Docs](https://expressjs.com)
- [PostgreSQL Docs](https://www.postgresql.org/docs)
- [Tailwind CSS](https://tailwindcss.com)
- [ECharts](https://echarts.apache.org)
- [Socket.io](https://socket.io)

## 📝 Лицензия

MIT License - смотрите файл LICENSE

## 🤝 Контрибьютинг

Приветствуются pull requests! Для больших изменений, пожалуйста, сначала откройте issue для обсуждения.

## 📧 Контакты

Для вопросов и предложений создавайте issues в репозитории.

---

**Сделано с ❤️ для инвесторов**
