import axios from 'axios'
import { config } from '../config/env.js'
import logger from '../config/logger.js'

class TinkoffService {
  constructor(token = null) {
    this.token = token || config.tinkoff.token
    this.apiUrl = config.tinkoff.apiUrl
    this.client = axios.create({
      baseURL: this.apiUrl,
      headers: {
        'Authorization': `Bearer ${this.token}`,
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    })
  }

  async getAccounts() {
    try {
      const response = await this.client.get('users/accounts')
      return response.data?.accounts || []
    } catch (error) {
      logger.error('Failed to get accounts:', error)
      throw error
    }
  }

  async getPortfolio(accountId) {
    try {
      const response = await this.client.get(`portfolio`, {
        params: { accountId }
      })
      return response.data
    } catch (error) {
      logger.error('Failed to get portfolio:', error)
      throw error
    }
  }

  async getInstrumentInfo(figi) {
    try {
      const response = await this.client.get(`instruments/by-figi?figi=${figi}`)
      return response.data?.instrument
    } catch (error) {
      logger.error(`Failed to get instrument ${figi}:`, error)
      throw error
    }
  }

  async getLastPrice(figi) {
    try {
      const response = await this.client.get(`market-data/last-prices`, {
        params: { 
          instrumentId: [figi],
          priceType: 'PRICE_TYPE_LAST'
        }
      })
      return response.data?.lastPrices?.[0]
    } catch (error) {
      logger.error(`Failed to get price for ${figi}:`, error)
      throw error
    }
  }

  async postOrder(accountId, figi, quantity, direction, orderType = 'ORDER_TYPE_MARKET') {
    try {
      const response = await this.client.post('orders', {
        accountId,
        figi,
        quantity,
        direction,
        orderType,
        priceType: 'PRICE_TYPE_UNSPECIFIED'
      })
      return response.data
    } catch (error) {
      logger.error('Failed to post order:', error)
      throw error
    }
  }

  async getOrderStatus(accountId, orderId) {
    try {
      const response = await this.client.get(`orders/${orderId}`, {
        params: { accountId }
      })
      return response.data
    } catch (error) {
      logger.error('Failed to get order status:', error)
      throw error
    }
  }

  async getCandleHistory(figi, from, to, interval = 'CANDLE_INTERVAL_1H') {
    try {
      const response = await this.client.get(`market-data/candles`, {
        params: {
          instrumentId: figi,
          from: from.toISOString(),
          to: to.toISOString(),
          interval
        }
      })
      return response.data?.candles || []
    } catch (error) {
      logger.error('Failed to get candle history:', error)
      throw error
    }
  }

  // Поиск инструмента по тикеру
  async findInstrument(ticker) {
    try {
      const response = await this.client.get('instruments/search', {
        params: { query: ticker }
      })
      return response.data?.instruments?.[0]
    } catch (error) {
      logger.error(`Failed to find instrument ${ticker}:`, error)
      throw error
    }
  }
}

export default TinkoffService
