// Custom hooks для управления состоянием

import { useState, useEffect } from 'react'
import { authService, portfolioService, botService } from '../services/api'

export function useAuth() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    checkAuth()
  }, [])

  async function checkAuth() {
    const token = localStorage.getItem('token')
    if (!token) {
      setLoading(false)
      return
    }

    try {
      const user = await authService.getCurrentUser(token)
      setUser(user)
    } catch (err) {
      localStorage.removeItem('token')
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function login(email, password) {
    try {
      const response = await authService.login(email, password)
      localStorage.setItem('token', response.token)
      setUser(response.user)
      return response
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  async function logout() {
    const token = localStorage.getItem('token')
    if (token) {
      await authService.logout(token)
    }
    localStorage.removeItem('token')
    setUser(null)
  }

  return { user, loading, error, login, logout, checkAuth }
}

export function usePortfolio() {
  const [portfolio, setPortfolio] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const token = localStorage.getItem('token')

  async function fetchPortfolio() {
    if (!token) return

    try {
      setLoading(true)
      const data = await portfolioService.getPortfolio(token)
      setPortfolio(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function updatePortfolio(accountId) {
    if (!token) return

    try {
      const data = await portfolioService.updatePortfolio(token, accountId)
      setPortfolio(data.portfolio)
      return data
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  useEffect(() => {
    fetchPortfolio()
  }, [token])

  return { portfolio, loading, error, fetchPortfolio, updatePortfolio }
}

export function useBot() {
  const [status, setStatus] = useState('stopped')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const token = localStorage.getItem('token')

  async function getStatus() {
    if (!token) return

    try {
      const data = await botService.getStatus(token)
      setStatus(data.status || 'stopped')
      return data
    } catch (err) {
      setError(err.message)
    }
  }

  async function startBot(accountId) {
    if (!token) return

    try {
      setLoading(true)
      const data = await botService.start(token, accountId)
      if (data.success) {
        setStatus('running')
      }
      return data
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  async function stopBot() {
    if (!token) return

    try {
      setLoading(true)
      const data = await botService.stop(token)
      if (data.success) {
        setStatus('stopped')
      }
      return data
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    getStatus()
  }, [token])

  return { status, loading, error, getStatus, startBot, stopBot }
}
