import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { nanoid } from 'nanoid';
import { storage } from '../storage';
import type { RegisterData, LoginData, User } from '@shared/schema';

// JWT secret - in production this should be in environment variables
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRES_IN = '7d';

export interface AuthTokens {
  accessToken: string;
  user: User;
}

export class AuthService {
  async register(data: RegisterData): Promise<{ user: User; verificationToken: string }> {
    // Check if user already exists
    const existingUser = await storage.getUserByEmail(data.email);
    if (existingUser) {
      throw new Error('User already exists with this email');
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(data.password, saltRounds);

    // Create user
    const user = await storage.createUser({
      email: data.email,
      password: hashedPassword,
      firstName: data.firstName,
      lastName: data.lastName,
      emailVerified: false,
    });

    // Generate verification token
    const verificationToken = nanoid(32);
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24); // 24 hours

    await storage.createVerificationToken({
      email: data.email,
      token: verificationToken,
      expiresAt,
    });

    return { user, verificationToken };
  }

  async login(data: LoginData): Promise<AuthTokens> {
    // Find user by email
    const user = await storage.getUserByEmail(data.email);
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

    return { accessToken, user };
  }

  async verifyEmail(token: string): Promise<User> {
    // Find verification token
    const verificationToken = await storage.getVerificationToken(token);
    if (!verificationToken) {
      throw new Error('Invalid verification token');
    }

    // Check if token is expired
    if (new Date() > verificationToken.expiresAt) {
      await storage.deleteVerificationToken(token);
      throw new Error('Verification token has expired');
    }

    // Find user by email
    const user = await storage.getUserByEmail(verificationToken.email);
    if (!user) {
      throw new Error('User not found');
    }

    // Update user as verified
    const updatedUser = await storage.updateUser(user.id, {
      emailVerified: true,
    });

    if (!updatedUser) {
      throw new Error('Failed to verify user');
    }

    // Delete verification token
    await storage.deleteVerificationToken(token);

    return updatedUser;
  }

  async resendVerification(email: string): Promise<string> {
    // Find user
    const user = await storage.getUserByEmail(email);
    if (!user) {
      throw new Error('User not found');
    }

    if (user.emailVerified) {
      throw new Error('Email is already verified');
    }

    // Generate new verification token
    const verificationToken = nanoid(32);
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24); // 24 hours

    await storage.createVerificationToken({
      email,
      token: verificationToken,
      expiresAt,
    });

    return verificationToken;
  }

  verifyToken(token: string): { userId: string; email: string } {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      return { userId: decoded.userId, email: decoded.email };
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  async getCurrentUser(token: string): Promise<User> {
    const decoded = this.verifyToken(token);
    const user = await storage.getUser(decoded.userId);
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }
}

export const authService = new AuthService();