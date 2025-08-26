import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../db';
import { users, verificationTokens } from '@shared/schema';
import { eq, and } from 'drizzle-orm';
import { emailService } from './email';
import type { RegisterData, LoginData, User } from '@shared/schema';

// JWT secret - in production this should be in environment variables
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRES_IN = '7d';

export interface AuthTokens {
  accessToken: string;
  user: User;
}

export class AuthService {
  async register(userData: RegisterData): Promise<{ message: string }> {
    // Check if user already exists
    const [existingUser] = await db
      .select()
      .from(users)
      .where(eq(users.email, userData.email));

    if (existingUser) {
      throw new Error('User already exists with this email');
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(userData.password, saltRounds);

    // Create user
    await db.insert(users).values({
      email: userData.email,
      password: hashedPassword,
      firstName: userData.firstName,
      lastName: userData.lastName,
      emailVerified: false,
    });

    // Create verification OTP and send email
    const otp = await this.createVerificationOtp(userData.email);
    await emailService.sendVerificationOtp(
      userData.email,
      otp,
      userData.firstName
    );

    return {
      message: 'Registration successful! Please check your email for the verification code.',
    };
  }

  async createVerificationOtp(email: string): Promise<string> {
    const otp = emailService.generateOtp();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Delete any existing OTP for this email
    await db.delete(verificationTokens).where(eq(verificationTokens.email, email));

    await db.insert(verificationTokens).values({
      email,
      otp,
      expiresAt,
    });

    return otp;
  }

  async verifyEmailOtp(email: string, otp: string): Promise<AuthTokens> {
    const [verificationToken] = await db
      .select()
      .from(verificationTokens)
      .where(and(
        eq(verificationTokens.email, email),
        eq(verificationTokens.otp, otp)
      ));

    if (!verificationToken || verificationToken.expiresAt < new Date()) {
      throw new Error('Invalid or expired OTP code');
    }

    // Mark user as verified
    await db
      .update(users)
      .set({ emailVerified: true })
      .where(eq(users.email, email));

    // Delete the used OTP
    await db.delete(verificationTokens).where(eq(verificationTokens.email, email));

    // Get the verified user
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email));

    if (!user) {
      throw new Error('User not found');
    }

    // Generate JWT token for automatic login
    const accessToken = jwt.sign(
      { userId: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        profileImageUrl: user.profileImageUrl,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      } as User,
    };
  }

  async resendVerificationOtp(email: string): Promise<{ message: string }> {
    // Check if user exists
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email));

    if (!user) {
      throw new Error('User not found');
    }

    if (user.emailVerified) {
      throw new Error('Email is already verified');
    }

    // Create new verification OTP and send email
    const otp = await this.createVerificationOtp(email);
    await emailService.sendVerificationOtp(
      email,
      otp,
      user.firstName || undefined
    );

    return {
      message: 'Verification code sent successfully to your email.',
    };
  }

  async login(data: LoginData): Promise<AuthTokens> {
    // Find user by email
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, data.email));

    if (!user) {
      throw new Error('Invalid email or password');
    }

    // Check if email is verified
    if (!user.emailVerified) {
      throw new Error('Please verify your email before logging in');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(data.password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    // Generate JWT token
    const accessToken = jwt.sign(
      { userId: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        profileImageUrl: user.profileImageUrl,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      } as User,
    };
  }

  async verifyToken(token: string): Promise<User> {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      console.log('Decoded token:', decoded);
      
      // Get user from database
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.id, decoded.userId));

      console.log('Found user in verifyToken:', user ? 'Yes' : 'No');

      if (!user) {
        throw new Error('User not found');
      }

      return {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        profileImageUrl: user.profileImageUrl,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      } as User;
    } catch (error) {
      console.error('Token verification error:', error);
      throw new Error('Invalid token');
    }
  }

  async requestPasswordReset(email: string): Promise<{ message: string }> {
    // Check if user exists
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email));

    if (!user) {
      // Don't reveal if email exists or not for security
      return {
        message: 'If an account with this email exists, you will receive a password reset code.',
      };
    }

    // Create password reset OTP
    const otp = await this.createPasswordResetOtp(email);
    await emailService.sendPasswordResetOtp(
      email,
      otp,
      user.firstName || undefined
    );

    return {
      message: 'If an account with this email exists, you will receive a password reset code.',
    };
  }

  async createPasswordResetOtp(email: string): Promise<string> {
    const otp = emailService.generateOtp();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Delete any existing password reset OTP for this email
    await db.delete(verificationTokens).where(eq(verificationTokens.email, email));

    await db.insert(verificationTokens).values({
      email,
      otp,
      expiresAt,
    });

    return otp;
  }

  async verifyPasswordResetOtp(email: string, otp: string): Promise<{ message: string }> {
    const [verificationToken] = await db
      .select()
      .from(verificationTokens)
      .where(and(
        eq(verificationTokens.email, email),
        eq(verificationTokens.otp, otp)
      ));

    if (!verificationToken || verificationToken.expiresAt < new Date()) {
      throw new Error('Invalid or expired OTP code');
    }

    return {
      message: 'OTP verified successfully. You can now reset your password.',
    };
  }

  async resetPassword(email: string, otp: string, newPassword: string): Promise<{ message: string }> {
    // Verify OTP first
    const [verificationToken] = await db
      .select()
      .from(verificationTokens)
      .where(and(
        eq(verificationTokens.email, email),
        eq(verificationTokens.otp, otp)
      ));

    if (!verificationToken || verificationToken.expiresAt < new Date()) {
      throw new Error('Invalid or expired OTP code');
    }

    // Check if user exists
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email));

    if (!user) {
      throw new Error('User not found');
    }

    // Hash new password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update user password
    await db
      .update(users)
      .set({ 
        password: hashedPassword,
        updatedAt: new Date()
      })
      .where(eq(users.email, email));

    // Delete the used OTP
    await db.delete(verificationTokens).where(eq(verificationTokens.email, email));

    return {
      message: 'Password reset successfully. You can now login with your new password.',
    };
  }

  async updateProfile(userId: string, profileData: { firstName?: string; lastName?: string; email?: string; bio?: string; profileImageUrl?: string }): Promise<{ user: User }> {
    const { firstName, lastName, email, bio, profileImageUrl } = profileData;

    console.log('Updating profile for userId:', userId);
    
    // First check if user exists
    const [existingUser] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId));

    console.log('Found existing user:', existingUser ? 'Yes' : 'No');

    if (!existingUser) {
      throw new Error('User not found');
    }

    // Create update object with only provided fields
    const updateData: any = {
      updatedAt: new Date(),
    };
    
    if (firstName !== undefined) updateData.firstName = firstName;
    if (lastName !== undefined) updateData.lastName = lastName;
    if (email !== undefined) updateData.email = email;
    if (profileImageUrl !== undefined) updateData.profileImageUrl = profileImageUrl;

    // Update user in database
    await db.update(users)
      .set(updateData)
      .where(eq(users.id, userId));

    // Get updated user
    const [updatedUser] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId));

    return {
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        profileImageUrl: updatedUser.profileImageUrl,
        emailVerified: updatedUser.emailVerified,
        createdAt: updatedUser.createdAt,
        updatedAt: updatedUser.updatedAt,
      } as User,
    };
  }
}

export const authService = new AuthService();