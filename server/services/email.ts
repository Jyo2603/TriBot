import nodemailer from 'nodemailer';

export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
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

  async sendVerificationOtp(email: string, otp: string, firstName?: string): Promise<void> {
    const name = firstName || 'there';

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'TriBot - Your Email Verification Code',
      html: `
        <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
          <h1 style="color: #4F46E5; text-align: center;">Welcome to TriBot! 🤖</h1>
          
          <p>Hi ${name},</p>
          
          <p>Thank you for signing up for TriBot, your AI companion for studying, career growth, and productivity!</p>
          
          <p>To verify your email address, please enter this 6-digit code:</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <div style="background-color: #F3F4F6; border: 2px dashed #4F46E5; padding: 20px; border-radius: 8px; display: inline-block;">
              <span style="font-size: 32px; font-weight: bold; color: #4F46E5; letter-spacing: 8px;">${otp}</span>
            </div>
          </div>
          
          <p style="text-align: center; color: #6B7280;">This code will expire in <strong>10 minutes</strong>.</p>
          
          <hr style="margin: 30px 0; border: none; border-top: 1px solid #E5E7EB;">
          
          <p style="color: #6B7280; font-size: 14px;">
            If you didn't create a TriBot account, you can safely ignore this email.
          </p>
        </div>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log('✅ OTP email sent successfully to:', email);
    } catch (error) {
      console.error('❌ Failed to send OTP email:', error);
      throw new Error('Failed to send verification email');
    }
  }

  async sendPasswordResetEmail(email: string, resetToken: string, firstName?: string): Promise<void> {
    const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
    const resetUrl = `${baseUrl}/reset-password?token=${resetToken}`;
    
    const name = firstName || 'there';

    const mailOptions = {
      from: process.env.EMAIL_USER,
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
      await this.transporter.sendMail(mailOptions);
      console.log('✅ Password reset email sent successfully to:', email);
    } catch (error) {
      console.error('❌ Failed to send password reset email:', error);
      throw new Error('Failed to send password reset email');
    }
  }

  // Helper function to generate 6-digit OTP
  generateOtp(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }
}

export const emailService = new EmailService();