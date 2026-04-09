# Быстрый Старт 🚀

## Для Windows, Mac или Linux

### Требования

- **Docker** и **Docker Compose** (рекомендуется)
- Или установите:
  - Node.js 18+
  - PostgreSQL 14+
  - npm/yarn

## Способ 1: Через Docker (Рекомендуется) 🐳

### Шаг 1: Клонирование

```bash
cd /path/to/torgbot
```

### Шаг 2: Настройка переменных окружения

```bash
# Backend
cd server
cp .env.example .env

# Отредактируйте .env и добавьте ваш Tinkoff Sandbox токен
# TINKOFF_SANDBOX_TOKEN=your_token_here
```

### Шаг 3: Запуск Docker Compose

```bash
cd /path/to/torgbot
docker-compose up -d
```

Это запустит:
- 🐘 PostgreSQL на `localhost:5432`
- 🔧 Backend на `http://localhost:5000`
- ⚛️ Frontend на `http://localhost:5173`

### Шаг 4: Откройте браузер

```
http://localhost:5173
```

## Способ 2: Локальная установка

### Backend

```bash
cd server

# Установка зависимостей
npm install

# Создание файла .env
cp .env.example .env

# Настройте переменные в .env
# DATABASE_URL=postgresql://username:password@localhost:5432/torgbot
# TINKOFF_SANDBOX_TOKEN=your_token

# Запуск миграций БД
npm run migrate

# Запуск в режиме разработки
npm run dev
```

Backend запустится на `http://localhost:5000`

### Frontend

```bash
cd client

# Установка зависимостей
npm install

# Запуск dev сервера
npm run dev
```

Frontend откроется на `http://localhost:5173`

## Тестирование API 🧪

### Используя Postman

1. **Регистрация**
```
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "username": "trader1",
  "email": "trader@example.com",
  "password": "password123"
}
```

2. **Вход**
```
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "trader@example.com",
  "password": "password123"
}
```

Скопируйте полученный `token` и используйте его для остальных запросов:

```
Authorization: Bearer YOUR_TOKEN_HERE
```

3. **Получить портфель**
```
GET http://localhost:5000/api/portfolio
Authorization: Bearer YOUR_TOKEN_HERE
```

4. **Запустить бота**
```
POST http://localhost:5000/api/bot/start
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: application/json

{
  "accountId": "your_account_id"
}
```

## Получение Tinkoff Sandbox Токена 🎫

1. Перейдите на https://www.tinkoff.ru/invest/
2. Создайте аккаунт или войдите
3. Перейдите в настройки → API → Sandbox
4. Получите токен
5. Скопируйте его в `.env` файл

## Типичные Ошибки и Решения 🐛

### Ошибка: "Cannot connect to database"

**Решение:**
```bash
# Проверьте, что PostgreSQL запущен
# Если используется Docker:
docker-compose ps

# Если локально:
sudo service postgresql status

# Создайте базу данных:
createdb torgbot
```

### Ошибка: "EADDRINUSE: address already in use"

```bash
# Порт уже занят. Найдите процесс:
lsof -i :5000  # Для backend
lsof -i :5173  # Для frontend

# Или используйте другой порт:
PORT=3000 npm run dev
```

### Ошибка: "Invalid token in Tinkoff API"

- Проверьте, что используется **Sandbox** токен, а не Production
- Убедитесь, что токен не истёк
- Перегенерируйте токен в настройках Tinkoff

## Структура Проекта 📁

```
torgbot/
├── client/                    # Frontend (React + Vite)
│   ├── src/
│   │   ├── components/       # React компоненты
│   │   ├── services/         # API сервисы
│   │   ├── hooks/            # Custom hooks
│   │   └── App.jsx
│   ├── vite.config.js
│   ├── package.json
│   └── tailwind.config.js
│
├── server/                    # Backend (Node.js + Express)
│   ├── src/
│   │   ├── config/           # Конфигурация
│   │   ├── routes/           # API маршруты
│   │   ├── services/         # Бизнес логика
│   │   ├── models/           # Sequelize модели
│   │   ├── middleware/       # Express middleware
│   │   └── server.js         # Точка входа
│   ├── package.json
│   └── .env.example
│
├── docker-compose.yml        # Docker Compose конфиг
└── README.md                 # Документация

```

## Команды для Разработки 💻

### Backend
```bash
cd server

# Разработка с hot reload
npm run dev

# Запуск миграций БД
npm run migrate

# Production сборка
npm start

# Проверка кода
npm run lint
```

### Frontend
```bash
cd client

# Разработка
npm run dev

# Production сборка
npm run build

# Просмотр production сборки
npm run preview

# Проверка кода
npm run lint
```

## Volume Management (Docker)

### Просмотр логов
```bash
docker-compose logs -f backend
docker-compose logs -f postgres
```

### Подключение к БД через psql
```bash
docker exec -it torgbot-db psql -U postgres -d torgbot
```

### Очистка
```bash
docker-compose down -v  # Удаляет контейнеры и volume'ы
```

## Production Deployment 🚀

### Сборка Docker образов
```bash
docker-compose build
```

### Запуск на сервере
```bash
docker-compose up -d --build
```

### Использование с Nginx (обратный прокси)
```nginx
upstream backend {
    server localhost:5000;
}

upstream frontend {
    server localhost:5173;
}

server {
    listen 80;
    server_name yourdomain.com;

    location /api {
        proxy_pass http://backend;
        proxy_set_header Host $host;
    }

    location / {
        proxy_pass http://frontend;
        proxy_set_header Host $host;
    }
}
```

## Дополнительные Ссылки 📚

- [README.md](../README.md) - Полная документация
- [Tinkoff API](https://tinkoff.github.io/investAPI/) - API документация
- [React Docs](https://react.dev)
- [Express Docs](https://expressjs.com)
- [Socket.io Docs](https://socket.io/docs/)

## Чит-лист 📋

| Команда | Назначение |
|---------|-----------|
| `docker-compose up` | Запустить все сервисы |
| `docker-compose down` | Остановить все сервисы |
| `npm run dev` | Запуск в режиме разработки |
| `npm run build` | Сборка для production |
| `npm run migrate` | Запуск миграций БД |

## Поддержка 💬

Если что-то не работает:
1. Проверьте логи: `docker-compose logs`
2. Убедитесь, что все переменные окружения установлены
3. Переустановите зависимости: `npm ci`
4. Свяжитесь с разработчиком

---

**Готово! Теперь вы можете начать разработку 🎉**
