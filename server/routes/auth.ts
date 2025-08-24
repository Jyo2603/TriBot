import type { Express } from "express";
import { authService } from "../services/auth";
import { authenticateToken } from "../middleware/auth";
import { registerSchema, loginSchema, verifyOtpSchema, resendOtpSchema } from "@shared/schema";

export function setupAuthRoutes(app: Express) {
  // Register route
  app.post('/api/auth/register', async (req, res) => {
    try {
      const validatedData = registerSchema.parse(req.body);
      const result = await authService.register(validatedData);
      res.status(201).json(result);
    } catch (error: any) {
      console.error('Registration error:', error);
      res.status(400).json({ message: error.message || 'Registration failed' });
    }
  });

  // Login route
  app.post('/api/auth/login', async (req, res) => {
    try {
      const validatedData = loginSchema.parse(req.body);
      const result = await authService.login(validatedData);
      res.json(result);
    } catch (error: any) {
      console.error('Login error:', error);
      res.status(400).json({ message: error.message || 'Login failed' });
    }
  });

  // Verify email OTP route
  app.post('/api/auth/verify-otp', async (req, res) => {
    try {
      const validatedData = verifyOtpSchema.parse(req.body);
      
      const result = await authService.verifyEmailOtp(validatedData.email, validatedData.otp);
      
      res.json({
        message: 'Email verified successfully! Welcome to TriBot!',
        accessToken: result.accessToken,
        user: {
          id: result.user.id,
          email: result.user.email,
          firstName: result.user.firstName,
          lastName: result.user.lastName,
          emailVerified: result.user.emailVerified,
        }
      });
    } catch (error: any) {
      console.error('OTP verification error:', error);
      res.status(400).json({ message: error.message || 'Invalid OTP code' });
    }
  });

  // Resend verification OTP route
  app.post('/api/auth/resend-otp', async (req, res) => {
    try {
      const validatedData = resendOtpSchema.parse(req.body);
      
      const result = await authService.resendVerificationOtp(validatedData.email);
      res.json(result);
    } catch (error: any) {
      console.error('Resend OTP error:', error);
      res.status(400).json({ message: error.message || 'Failed to resend verification code' });
    }
  });

  // Get current user route (protected)
  app.get('/api/auth/user', authenticateToken, async (req: any, res) => {
    try {
      res.json(req.user);
    } catch (error: any) {
      console.error('Get user error:', error);
      res.status(500).json({ message: 'Failed to get user information' });
    }
  });

  // Logout route
  app.post('/api/auth/logout', async (req, res) => {
    try {
      // For JWT-based auth, logout is primarily handled on the client side
      // by removing the token from localStorage
      res.json({ message: 'Logged out successfully' });
    } catch (error: any) {
      console.error('Logout error:', error);
      res.status(500).json({ message: 'Logout failed' });
    }
  });
}