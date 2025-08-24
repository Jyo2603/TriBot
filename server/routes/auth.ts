import type { Express, Response } from "express";
import { authService } from "../services/auth";
import { emailService } from "../services/email";
import { authenticateToken } from "../middleware/auth";
import { registerSchema, loginSchema } from "@shared/schema";

export function setupAuthRoutes(app: Express) {
  // Register route
  app.post('/api/auth/register', async (req, res: Response) => {
    try {
      const validatedData = registerSchema.parse(req.body);
      
      const { user, verificationToken } = await authService.register(validatedData);
      
      // Send verification email
      await emailService.sendVerificationEmail(
        user.email, 
        verificationToken, 
        user.firstName || undefined
      );

      res.status(201).json({
        message: 'Registration successful! Please check your email to verify your account.',
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          emailVerified: user.emailVerified,
        }
      });
    } catch (error: any) {
      console.error('Registration error:', error);
      res.status(400).json({ 
        message: error.message || 'Registration failed' 
      });
    }
  });

  // Login route
  app.post('/api/auth/login', async (req, res: Response) => {
    try {
      const validatedData = loginSchema.parse(req.body);
      
      const { accessToken, user } = await authService.login(validatedData);

      res.json({
        message: 'Login successful',
        accessToken,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          emailVerified: user.emailVerified,
        }
      });
    } catch (error: any) {
      console.error('Login error:', error);
      res.status(401).json({ 
        message: error.message || 'Login failed' 
      });
    }
  });

  // Email verification route
  app.post('/api/auth/verify-email', async (req, res: Response) => {
    try {
      const { token } = req.body;
      
      if (!token) {
        return res.status(400).json({ message: 'Verification token is required' });
      }

      const user = await authService.verifyEmail(token);

      res.json({
        message: 'Email verified successfully! You can now log in.',
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          emailVerified: user.emailVerified,
        }
      });
    } catch (error: any) {
      console.error('Email verification error:', error);
      res.status(400).json({ 
        message: error.message || 'Email verification failed' 
      });
    }
  });

  // Resend verification email
  app.post('/api/auth/resend-verification', async (req, res: Response) => {
    try {
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({ message: 'Email is required' });
      }

      const verificationToken = await authService.resendVerification(email);
      
      // Send new verification email
      await emailService.sendVerificationEmail(email, verificationToken);

      res.json({
        message: 'Verification email sent! Please check your inbox.'
      });
    } catch (error: any) {
      console.error('Resend verification error:', error);
      res.status(400).json({ 
        message: error.message || 'Failed to resend verification email' 
      });
    }
  });

  // Get current user (protected route)
  app.get('/api/auth/user', authenticateToken, async (req: any, res: Response) => {
    try {
      const authHeader = req.headers.authorization;
      const token = authHeader?.split(' ')[1];
      
      if (!token) {
        return res.status(401).json({ message: 'No token provided' });
      }

      const user = await authService.getCurrentUser(token);
      
      res.json({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt,
      });
    } catch (error: any) {
      console.error('Get user error:', error);
      res.status(401).json({ 
        message: error.message || 'Failed to get user' 
      });
    }
  });

  // Logout route (client-side handles token removal)
  app.post('/api/auth/logout', (req, res: Response) => {
    res.json({ message: 'Logged out successfully' });
  });
}