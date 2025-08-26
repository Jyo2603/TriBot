import type { Express } from "express";
import multer from "multer";
import { authService } from "../services/auth";
import { storage } from "../storage";
import { authenticateToken } from "../middleware/auth";
import { registerSchema, loginSchema, verifyOtpSchema, resendOtpSchema, forgotPasswordSchema, resetPasswordOtpSchema, resetPasswordSchema } from "@shared/schema";

// Configure multer for avatar uploads
const avatarUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed.'));
    }
  }
});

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
      
      // The user is already authenticated by middleware, just return the user data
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
        (req.user as any).id,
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

  // Send SMS verification code for 2FA setup
  app.post('/api/auth/send-verification-code', authenticateToken, async (req, res) => {
    try {
      const { phoneNumber } = req.body;
      const userId = (req.user as any).id;
      
      if (!phoneNumber) {
        return res.status(400).json({ message: 'Phone number is required' });
      }

      // Generate a 6-digit verification code
      const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
      
      // Store the verification code temporarily (in real app, use Redis or database)
      // For demo purposes, we'll simulate SMS sending
      console.log(`SMS Verification Code for ${phoneNumber}: ${verificationCode}`);
      
      // In a real application, you would:
      // 1. Use a service like Twilio to send SMS
      // 2. Store the verification code in a temporary store with expiration
      // For now, we'll just simulate success and log the code
      
      res.json({ 
        message: 'Verification code sent successfully',
        // In development, we'll return the code for testing
        ...(process.env.NODE_ENV === 'development' && { code: verificationCode })
      });
    } catch (error: any) {
      console.error('Send verification code error:', error);
      res.status(500).json({ message: 'Failed to send verification code' });
    }
  });

  // Verify phone number and enable 2FA
  app.post('/api/auth/verify-phone', authenticateToken, async (req, res) => {
    try {
      const { phoneNumber, code } = req.body;
      const userId = (req.user as any).id;
      
      if (!phoneNumber || !code) {
        return res.status(400).json({ message: 'Phone number and verification code are required' });
      }

      // In a real application, you would verify the code against stored value
      // For demo purposes, we'll accept any 6-digit code
      if (code.length !== 6 || !/^\d{6}$/.test(code)) {
        return res.status(400).json({ message: 'Invalid verification code format' });
      }

      // For development, we'll simulate successful verification
      console.log(`Phone verification successful for user ${userId}: ${phoneNumber}`);
      
      res.json({ 
        message: 'Phone number verified and 2FA enabled successfully',
        twoFactorEnabled: true,
        phoneNumber: phoneNumber
      });
    } catch (error: any) {
      console.error('Verify phone error:', error);
      res.status(500).json({ message: 'Phone verification failed' });
    }
  });

  // Disable 2FA
  app.post('/api/auth/disable-2fa', authenticateToken, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      
      // In a real application, you would update the user's 2FA settings in the database
      console.log(`2FA disabled for user ${userId}`);
      
      res.json({ 
        message: '2FA disabled successfully',
        twoFactorEnabled: false
      });
    } catch (error: any) {
      console.error('Disable 2FA error:', error);
      res.status(500).json({ message: 'Failed to disable 2FA' });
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
      const userId = (req.user as any).id;
      
      // Delete all user-related data from database
      await storage.deleteAllUserData(userId);
      
      res.json({ 
        message: 'Account and all associated data have been permanently deleted. You can register again with the same email if desired.' 
      });
    } catch (error: any) {
      console.error('Delete account error:', error);
      res.status(500).json({ message: 'Failed to delete account' });
    }
  });

  // Upload avatar route
  app.post('/api/auth/upload-avatar', authenticateToken, avatarUpload.single('avatar'), async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const file = req.file;
      
      if (!file) {
        return res.status(400).json({ message: 'No image uploaded' });
      }

      // For now, we'll simulate storing the image and return a success message
      // In a real application, you would:
      // 1. Upload to cloud storage (AWS S3, Cloudinary, etc.)
      // 2. Store the URL in the database
      // 3. Return the URL to update the user's profile
      
      console.log(`Avatar uploaded for user ${userId}: ${file.originalname}, size: ${file.size} bytes`);
      
      // Update user profile with new avatar URL (simulated)
      const profileImageUrl = `/uploads/avatars/${userId}-${Date.now()}-${file.originalname}`;
      
      // In a real app, you would save this URL to the database
      await authService.updateProfile(userId, { profileImageUrl });

      res.json({ 
        message: 'Profile picture uploaded successfully',
        profileImageUrl: profileImageUrl
      });
    } catch (error: any) {
      console.error('Avatar upload error:', error);
      if (error.message.includes('Invalid file type')) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'Failed to upload profile picture' });
      }
    }
  });
}