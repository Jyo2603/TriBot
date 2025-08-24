import nodemailer from 'nodemailer';

export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    // For development, we'll use a mock email service
    // In production, you'd configure with real SMTP settings
    this.transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }

  async sendVerificationEmail(email: string, verificationToken: string, firstName?: string): Promise<void> {
    const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
    const verificationUrl = `${baseUrl}/verify-email?token=${verificationToken}`;
    
    const name = firstName || 'there';

    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@tribot.com',
      to: email,
      subject: 'Welcome to TriBot - Verify Your Email',
      html: `
        <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
          <h1 style="color: #4F46E5; text-align: center;">Welcome to TriBot! 🤖</h1>
          
          <p>Hi ${name},</p>
          
          <p>Thank you for signing up for TriBot, your AI companion for studying, career growth, and productivity!</p>
          
          <p>To get started, please verify your email address by clicking the button below:</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${verificationUrl}" 
               style="background-color: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
              Verify Email Address
            </a>
          </div>
          
          <p>Or copy and paste this link into your browser:</p>
          <p style="word-break: break-all; color: #6B7280;">${verificationUrl}</p>
          
          <p>This verification link will expire in 24 hours.</p>
          
          <hr style="margin: 30px 0; border: none; border-top: 1px solid #E5E7EB;">
          
          <p style="color: #6B7280; font-size: 14px;">
            If you didn't create a TriBot account, you can safely ignore this email.
          </p>
        </div>
      `,
    };

    try {
      if (process.env.NODE_ENV === 'development') {
        // In development, just log the email instead of sending
        console.log('📧 Email would be sent to:', email);
        console.log('🔗 Verification URL:', verificationUrl);
        console.log('✉️ Email content:', mailOptions.html);
      } else {
        await this.transporter.sendMail(mailOptions);
      }
    } catch (error) {
      console.error('Failed to send verification email:', error);
      throw new Error('Failed to send verification email');
    }
  }

  async sendPasswordResetEmail(email: string, resetToken: string, firstName?: string): Promise<void> {
    const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
    const resetUrl = `${baseUrl}/reset-password?token=${resetToken}`;
    
    const name = firstName || 'there';

    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@tribot.com',
      to: email,
      subject: 'TriBot - Reset Your Password',
      html: `
        <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
          <h1 style="color: #4F46E5; text-align: center;">Reset Your Password</h1>
          
          <p>Hi ${name},</p>
          
          <p>We received a request to reset your password for your TriBot account.</p>
          
          <p>Click the button below to reset your password:</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" 
               style="background-color: #DC2626; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
              Reset Password
            </a>
          </div>
          
          <p>Or copy and paste this link into your browser:</p>
          <p style="word-break: break-all; color: #6B7280;">${resetUrl}</p>
          
          <p>This reset link will expire in 1 hour.</p>
          
          <hr style="margin: 30px 0; border: none; border-top: 1px solid #E5E7EB;">
          
          <p style="color: #6B7280; font-size: 14px;">
            If you didn't request a password reset, you can safely ignore this email.
          </p>
        </div>
      `,
    };

    try {
      if (process.env.NODE_ENV === 'development') {
        // In development, just log the email instead of sending
        console.log('📧 Password reset email would be sent to:', email);
        console.log('🔗 Reset URL:', resetUrl);
        console.log('✉️ Email content:', mailOptions.html);
      } else {
        await this.transporter.sendMail(mailOptions);
      }
    } catch (error) {
      console.error('Failed to send password reset email:', error);
      throw new Error('Failed to send password reset email');
    }
  }
}

export const emailService = new EmailService();