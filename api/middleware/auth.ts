import { Request, Response, NextFunction } from 'express'
import { verifyToken, extractTokenFromHeader } from '../utils/jwt'
import { createError } from './errorHandler'

export interface AuthRequest extends Request {
  user?: {
    userId: string
    email: string
    username: string
    role: 'user' | 'admin'
  }
}

export const authenticate = (req: AuthRequest, res: Response, next: NextFunction): void => {
  try {
    const authHeader = req.headers.authorization
    const token = extractTokenFromHeader(authHeader)

    if (!token) {
      throw createError('Access denied. No token provided.', 401)
    }

    const decoded = verifyToken(token)
    req.user = decoded
    next()
  } catch (error) {
    if (error instanceof Error && error.name === 'TokenExpiredError') {
      next(createError('Token expired', 401))
    } else {
      next(createError('Invalid token', 401))
    }
  }
}

export const isAdmin = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (req.user && req.user.role === 'admin') {
    next()
  } else {
    next(createError('Access denied. Admin role required.', 403))
  }
}