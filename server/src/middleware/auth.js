import jwt from 'jsonwebtoken'
import { config } from '../config/env.js'
import logger from '../config/logger.js'

export function protect(req, res, next) {
  try {
    const token = req.headers.authorization?.split(' ')[1]

    if (!token) {
      return res.status(401).json({ message: 'No token provided' })
    }

    const decoded = jwt.verify(token, config.jwt.secret)
    req.user = decoded
    next()
  } catch (error) {
    logger.error('Auth middleware error:', error)
    res.status(401).json({ message: 'Invalid token' })
  }
}

export function errorHandler(err, req, res, next) {
  logger.error('Error:', err)

  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: err.message })
  }

  if (err.name === 'UnauthorizedError') {
    return res.status(401).json({ message: 'Unauthorized' })
  }

  res.status(500).json({ 
    message: 'Internal Server Error',
    error: config.env === 'development' ? err.message : undefined
  })
}

export default {
  protect,
  errorHandler,
}
