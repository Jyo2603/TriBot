import type { Express } from "express";
import { authService } from "../services/auth";
import { authenticateToken } from "../middleware/auth";
import { registerSchema, loginSchema, verifyOtpSchema, resendOtpSchema, forgotPasswordSchema, resetPasswordOtpSchema, resetPasswordSchema } from "@shared/schema";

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
      // Prevent caching to ensure fresh user data
      res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.set('Pragma', 'no-cache');
      res.set('Expires', '0');
      res.set('Surrogate-Control', 'no-store');
      
      // Get fresh user data from database
      const freshUser = await authService.verifyToken((req as any).token);
      res.json(freshUser);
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

  // Forgot password route
  app.post('/api/auth/forgot-password', async (req, res) => {
    try {
      const validatedData = forgotPasswordSchema.parse(req.body);
      const result = await authService.requestPasswordReset(validatedData.email);
      res.json(result);
    } catch (error: any) {
      console.error('Forgot password error:', error);
      res.status(400).json({ message: error.message || 'Failed to process password reset request' });
    }
  });

  // Verify password reset OTP route
  app.post('/api/auth/verify-reset-otp', async (req, res) => {
    try {
      const validatedData = resetPasswordOtpSchema.parse(req.body);
      const result = await authService.verifyPasswordResetOtp(validatedData.email, validatedData.otp);
      res.json(result);
    } catch (error: any) {
      console.error('Verify reset OTP error:', error);
      res.status(400).json({ message: error.message || 'Invalid OTP code' });
    }
  });

  // Reset password route
  app.post('/api/auth/reset-password', async (req, res) => {
    try {
      const validatedData = resetPasswordSchema.parse(req.body);
      const result = await authService.resetPassword(
        validatedData.email,
        validatedData.otp,
        validatedData.newPassword
      );
      res.json(result);
    } catch (error: any) {
      console.error('Reset password error:', error);
      res.status(400).json({ message: error.message || 'Failed to reset password' });
    }
  });

  // Update profile route
  app.put('/api/auth/update-profile', authenticateToken, async (req, res) => {
    try {
      const { firstName, lastName, email, bio } = req.body;
      
      // Basic validation
      if (!firstName || !lastName || !email) {
        return res.status(400).json({ message: 'First name, last name, and email are required' });
      }

      console.log('Update profile request for user:', (req.user as any));
      
      // Update the user profile in the auth service
      const result = await authService.updateProfile(
        (req.user as any).userId,
        { firstName, lastName, email, bio }
      );

      res.json({ 
        message: 'Profile updated successfully',
        user: result.user 
      });
    } catch (error: any) {
      console.error('Update profile error:', error);
      res.status(500).json({ message: 'Failed to update profile' });
    }
  });

  // Notification settings routes
  app.get('/api/notifications/settings', authenticateToken, async (req, res) => {
    try {
      // Return default notification settings (mock implementation)
      const settings = {
        email: {
          studyReminders: true,
          careerUpdates: true,
          focusSessionReminders: true,
          weeklyReports: true,
          newFeatures: false,
        },
        push: {
          taskDeadlines: true,
          focusBreaks: true,
          dailySummary: false,
        },
        frequency: 'immediate',
        quietHours: {
          enabled: false,
          start: '22:00',
          end: '08:00',
        },
      };
      res.json(settings);
    } catch (error: any) {
      console.error('Get notification settings error:', error);
      res.status(500).json({ message: 'Failed to get notification settings' });
    }
  });

  app.put('/api/notifications/settings', authenticateToken, async (req, res) => {
    try {
      // Save notification settings (mock implementation)
      // In a real app, you would save to database here
      res.json({ message: 'Notification settings updated successfully' });
    } catch (error: any) {
      console.error('Update notification settings error:', error);
      res.status(500).json({ message: 'Failed to update notification settings' });
    }
  });

  // Connected apps routes
  app.get('/api/integrations/connected-apps', authenticateToken, async (req, res) => {
    try {
      // Return mock connected apps data
      const connectedApps: any[] = [];
      res.json(connectedApps);
    } catch (error: any) {
      console.error('Get connected apps error:', error);
      res.status(500).json({ message: 'Failed to get connected apps' });
    }
  });

  app.post('/api/integrations/connect/:appId', authenticateToken, async (req, res) => {
    try {
      const { appId } = req.params;
      // Mock OAuth connection
      res.json({ message: `Successfully connected to ${appId}` });
    } catch (error: any) {
      console.error('Connect app error:', error);
      res.status(500).json({ message: 'Failed to connect app' });
    }
  });

  app.delete('/api/integrations/disconnect/:appId', authenticateToken, async (req, res) => {
    try {
      const { appId } = req.params;
      // Mock disconnection
      res.json({ message: `Successfully disconnected from ${appId}` });
    } catch (error: any) {
      console.error('Disconnect app error:', error);
      res.status(500).json({ message: 'Failed to disconnect app' });
    }
  });

  // Privacy and data routes
  app.get('/api/privacy/settings', authenticateToken, async (req, res) => {
    try {
      // Return default privacy settings
      const settings = {
        dataCollection: true,
        analyticsSharing: false,
        marketingEmails: false,
        thirdPartySharing: false,
        dataRetention: '1year',
      };
      res.json(settings);
    } catch (error: any) {
      console.error('Get privacy settings error:', error);
      res.status(500).json({ message: 'Failed to get privacy settings' });
    }
  });

  app.put('/api/privacy/settings', authenticateToken, async (req, res) => {
    try {
      // Save privacy settings (mock implementation)
      res.json({ message: 'Privacy settings updated successfully' });
    } catch (error: any) {
      console.error('Update privacy settings error:', error);
      res.status(500).json({ message: 'Failed to update privacy settings' });
    }
  });

  app.post('/api/privacy/export-data', authenticateToken, async (req, res) => {
    try {
      // Mock data export
      res.json({ message: 'Data export initiated. You will receive an email with your data within 24 hours.' });
    } catch (error: any) {
      console.error('Export data error:', error);
      res.status(500).json({ message: 'Failed to initiate data export' });
    }
  });

  app.delete('/api/privacy/delete-account', authenticateToken, async (req, res) => {
    try {
      // Mock account deletion
      res.json({ message: 'Account deletion initiated. Your account will be deleted within 30 days.' });
    } catch (error: any) {
      console.error('Delete account error:', error);
      res.status(500).json({ message: 'Failed to delete account' });
    }
  });
}