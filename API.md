# API and Integration Guide

## WebSocket Connection

### Client-Side Connection

```javascript
import { io } from 'socket.io-client'

const socket = io('ws://localhost:5001', {
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
})

// Join user-specific room
socket.emit('join-room', userId)

// Listen for events
socket.on('bot-action', (data) => {
  console.log('Bot action:', data)
  // { action, message, ticker, quantity, price, timestamp }
})

socket.on('price-update', (data) => {
  console.log('Price update:', data)
  // { ticker, price, change, timestamp }
})

socket.on('portfolio-update', (data) => {
  console.log('Portfolio update:', data)
  // { totalValue, cash, positions }
})

socket.on('notification', (data) => {
  console.log('Notification:', data)
  // { action, message, details }
})
```

## REST API Endpoints

### Authentication

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "trader_name",
  "email": "trader@example.com",
  "password": "secure_password"
}

Response 201:
{
  "message": "User created successfully",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "username": "trader_name",
    "email": "trader@example.com"
  }
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "trader@example.com",
  "password": "secure_password"
}

Response 200:
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": { ... }
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...

Response 200:
{
  "id": 1,
  "username": "trader_name",
  "email": "trader@example.com",
  "is_active": true,
  "created_at": "2024-01-01T00:00:00Z"
}
```

### Portfolio

#### Get Portfolio
```http
GET /api/portfolio
Authorization: Bearer TOKEN

Response 200:
{
  "id": 1,
  "user_id": 1,
  "cash": 50000,
  "total_value": 150000,
  "positions": [
    {
      "id": 1,
      "ticker": "YNDX",
      "figi": "BBG004730N88",
      "quantity": 10,
      "current_price": 5000,
      "average_price": 4900
    }
  ]
}
```

#### Get Positions
```http
GET /api/portfolio/positions
Authorization: Bearer TOKEN

Response 200:
[
  {
    "id": 1,
    "ticker": "YNDX",
    "figi": "BBG004730N88",
    "quantity": 10,
    "current_price": 5000,
    "average_price": 4900
  },
  ...
]
```

#### Update Portfolio from API
```http
POST /api/portfolio/update
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "accountId": "account_id_from_tinkoff"
}

Response 200:
{
  "message": "Portfolio updated",
  "portfolio": { ... }
}
```

### Trades

#### Get All Trades
```http
GET /api/trades
Authorization: Bearer TOKEN

Response 200:
[
  {
    "id": 1,
    "user_id": 1,
    "ticker": "YNDX",
    "figi": "BBG004730N88",
    "operation": "BUY",
    "quantity": 10,
    "price": 5000,
    "commission": 50,
    "bot_initiated": true,
    "created_at": "2024-01-01T12:00:00Z"
  },
  ...
]
```

#### Get Trade by ID
```http
GET /api/trades/1
Authorization: Bearer TOKEN

Response 200:
{
  "id": 1,
  "user_id": 1,
  "ticker": "YNDX",
  "operation": "BUY",
  ...
}
```

#### Create New Trade
```http
POST /api/trades
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "ticker": "YNDX",
  "figi": "BBG004730N88",
  "operation": "BUY",
  "quantity": 5,
  "price": 5000
}

Response 201:
{
  "id": 2,
  "user_id": 1,
  "ticker": "YNDX",
  "operation": "BUY",
  "quantity": 5,
  "price": 5000,
  ...
}
```

### Bot

#### Get Bot Status
```http
GET /api/bot/status
Authorization: Bearer TOKEN

Response 200:
{
  "status": "running",
  "running": true,
  "tradesCount": 5,
  "lastTradeTime": 1704096000000
}
```

#### Start Bot
```http
POST /api/bot/start
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "accountId": "your_tinkoff_account_id"
}

Response 200:
{
  "message": "Bot started",
  "success": true
}
```

#### Stop Bot
```http
POST /api/bot/stop
Authorization: Bearer TOKEN

Response 200:
{
  "message": "Bot stopped",
  "success": true
}
```

#### Get Bot History
```http
GET /api/bot/history
Authorization: Bearer TOKEN

Response 200:
[
  {
    "id": 1,
    "user_id": 1,
    "action": "Portfolio analyzed",
    "status": "SUCCESS",
    "metadata": {
      "accountId": "...",
      "positionsCount": 3
    },
    "created_at": "2024-01-01T12:00:00Z"
  },
  ...
]
```

#### Get Notifications
```http
GET /api/bot/notifications
Authorization: Bearer TOKEN

Response 200:
[
  {
    "id": 1,
    "user_id": 1,
    "message": "Продал 10 YNDX по $5000",
    "action": "SELL",
    "details": {
      "orderId": "...",
      "quantity": 10,
      "price": 5000
    },
    "read": false,
    "created_at": "2024-01-01T12:00:00Z"
  },
  ...
]
```

#### Mark Notification as Read
```http
PUT /api/bot/notifications/1/read
Authorization: Bearer TOKEN

Response 200:
{
  "id": 1,
  "read": true,
  ...
}
```

## Error Handling

Standard error responses:

```json
{
  "message": "Error description",
  "error": "Details (development only)"
}
```

Common HTTP Status Codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized (no/invalid token)
- `404` - Not Found
- `409` - Conflict (e.g., user already exists)
- `500` - Server Error

## Rate Limiting

- API: 100 requests per 15 minutes per IP
- Tinkoff API: Depends on your plan

## Best Practices

1. **Token Management**
   ```javascript
   // Store token safely
   localStorage.setItem('token', response.token)
   
   // Use in requests
   headers: {
     'Authorization': `Bearer ${token}`
   }
   
   // Clear on logout
   localStorage.removeItem('token')
   ```

2. **Error Handling**
   ```javascript
   try {
     const response = await fetch(url, options)
     if (!response.ok) {
       const error = await response.json()
       throw new Error(error.message)
     }
     return response.json()
   } catch (err) {
     console.error('API Error:', err)
     // Show user-friendly message
   }
   ```

3. **WebSocket Connection**
   ```javascript
   socket.on('disconnect', () => {
     // Attempt to reconnect
     // Connection will auto-reconnect with exponential backoff
   })
   
   socket.on('connect_error', (error) => {
     console.error('Connection error:', error)
   })
   ```

4. **Polling Alternative**
   If WebSocket is not available:
   ```javascript
   // Poll bot status every 5 seconds
   setInterval(async () => {
     const status = await botService.getStatus(token)
     // Update UI
   }, 5000)
   ```

## Integration Examples

### React Component with API

```jsx
import { useEffect, useState } from 'react'
import { botService } from '../services/api'

export function BotDashboard() {
  const [status, setStatus] = useState('stopped')
  const [loading, setLoading] = useState(false)
  const token = localStorage.getItem('token')

  useEffect(() => {
    fetchStatus()
  }, [])

  const fetchStatus = async () => {
    const data = await botService.getStatus(token)
    setStatus(data.status)
  }

  const handleStartBot = async () => {
    setLoading(true)
    try {
      await botService.start(token, 'account_id')
      setStatus('running')
    } catch (err) {
      console.error('Failed to start bot:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <p>Bot Status: {status}</p>
      <button onClick={handleStartBot} disabled={loading}>
        {loading ? 'Starting...' : 'Start Bot'}
      </button>
    </div>
  )
}
```

---

For more information, see [README.md](./README.md)
