import type { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth';

export interface AuthenticatedRequest extends Request {
  user: {
    userId: string;
    email: string;
  };
}

export const authenticateToken = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      res.status(401).json({ message: 'Access token required' });
      return;
    }

    const decoded = await authService.verifyToken(token);
    (req as AuthenticatedRequest).user = {
      userId: decoded.id,
      email: decoded.email,
    };
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};

// Optional authentication - doesn't fail if no token provided
export const optionalAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const decoded = await authService.verifyToken(token);
      (req as AuthenticatedRequest).user = {
        userId: decoded.id,
        email: decoded.email,
      };
    }
    next();
  } catch (error) {
    // If token is invalid, just continue without user
    next();
  }
};