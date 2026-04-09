// API Service для взаимодействия с backend
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export const authService = {
  register: async (username, email, password) => {
    const res = await fetch(`${API_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password })
    })
    return res.json()
  },

  login: async (email, password) => {
    const res = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
    return res.json()
  },

  getCurrentUser: async (token) => {
    const res = await fetch(`${API_URL}/api/auth/me`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    return res.json()
  },

  logout: async (token) => {
    const res = await fetch(`${API_URL}/api/auth/logout`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    })
    return res.json()
  }
}

export const portfolioService = {
  getPortfolio: async (token) => {
    const res = await fetch(`${API_URL}/api/portfolio`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    return res.json()
  },

  getPositions: async (token) => {
    const res = await fetch(`${API_URL}/api/portfolio/positions`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    return res.json()
  },

  updatePortfolio: async (token, accountId) => {
    const res = await fetch(`${API_URL}/api/portfolio/update`, {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ accountId })
    })
    return res.json()
  }
}

export const tradesService = {
  getTrades: async (token) => {
    const res = await fetch(`${API_URL}/api/trades`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    return res.json()
  },

  getTrade: async (token, tradeId) => {
    const res = await fetch(`${API_URL}/api/trades/${tradeId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    return res.json()
  },

  createTrade: async (token, tradeData) => {
    const res = await fetch(`${API_URL}/api/trades`, {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(tradeData)
    })
    return res.json()
  }
}

export const botService = {
  getStatus: async (token) => {
    const res = await fetch(`${API_URL}/api/bot/status`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    return res.json()
  },

  start: async (token, accountId) => {
    const res = await fetch(`${API_URL}/api/bot/start`, {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ accountId })
    })
    return res.json()
  },

  stop: async (token) => {
    const res = await fetch(`${API_URL}/api/bot/stop`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    })
    return res.json()
  },

  getHistory: async (token) => {
    const res = await fetch(`${API_URL}/api/bot/history`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    return res.json()
  },

  getNotifications: async (token) => {
    const res = await fetch(`${API_URL}/api/bot/notifications`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    return res.json()
  },

  markAsRead: async (token, notificationId) => {
    const res = await fetch(`${API_URL}/api/bot/notifications/${notificationId}/read`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${token}` }
    })
    return res.json()
  }
}

export default {
  authService,
  portfolioService,
  tradesService,
  botService
}
