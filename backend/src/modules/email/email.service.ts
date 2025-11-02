import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter | null = null;

  constructor(private prisma: PrismaService) {
    this.initializeTransporter();
  }

  private async initializeTransporter() {
    try {
      // Load SMTP settings from database
      const settings = await this.getSmtpSettings();

      if (settings && settings.isEnabled) {
        this.transporter = nodemailer.createTransport({
          host: settings.host,
          port: settings.port,
          secure: settings.secure,
          auth: {
            user: settings.username,
            pass: settings.password,
          },
        });

        // Verify connection
        await this.transporter.verify();
        this.logger.log('SMTP connection established successfully');
      } else {
        this.logger.warn('SMTP not configured. Email features will be disabled.');
      }
    } catch (error) {
      this.logger.error('Failed to initialize SMTP transporter', error);
      this.transporter = null;
    }
  }

  async getSmtpSettings() {
    try {
      return await this.prisma.smtpSettings.findFirst();
    } catch (error) {
      return null;
    }
  }

  async updateSmtpSettings(data: {
    host: string;
    port: number;
    secure: boolean;
    username: string;
    password: string;
    fromEmail: string;
    fromName: string;
    isEnabled: boolean;
  }) {
    // Update or create SMTP settings
    const existing = await this.prisma.smtpSettings.findFirst();

    const settings = existing
      ? await this.prisma.smtpSettings.update({
          where: { id: existing.id },
          data,
        })
      : await this.prisma.smtpSettings.create({
          data,
        });

    // Reinitialize transporter with new settings
    await this.initializeTransporter();

    return settings;
  }

  async testSmtpConnection() {
    if (!this.transporter) {
      throw new Error('SMTP not configured');
    }

    try {
      await this.transporter.verify();
      return { success: true, message: 'SMTP connection successful' };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'SMTP connection failed'
      };
    }
  }

  async sendEmail(to: string, subject: string, html: string, text?: string) {
    if (!this.transporter) {
      this.logger.warn('Cannot send email: SMTP not configured');
      return { success: false, message: 'SMTP not configured' };
    }

    try {
      const settings = await this.getSmtpSettings();

      const info = await this.transporter.sendMail({
        from: `"${settings.fromName}" <${settings.fromEmail}>`,
        to,
        subject,
        text: text || subject,
        html,
      });

      this.logger.log(`Email sent to ${to}: ${info.messageId}`);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      this.logger.error(`Failed to send email to ${to}`, error);
      return { success: false, message: error.message };
    }
  }

  // Password Reset Email
  async sendPasswordResetEmail(email: string, resetToken: string, username: string) {
    const resetUrl = `${process.env.FRONTEND_APP_URL}/reset-password?token=${resetToken}`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; padding: 12px 30px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
          .warning { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔐 Password Reset Request</h1>
          </div>
          <div class="content">
            <p>Hi <strong>${username}</strong>,</p>

            <p>We received a request to reset your password for your Terminal Pricing account.</p>

            <p>Click the button below to reset your password:</p>

            <center>
              <a href="${resetUrl}" class="button">Reset Password</a>
            </center>

            <div class="warning">
              ⚠️ <strong>Security Notice:</strong><br>
              This link will expire in <strong>1 hour</strong>.<br>
              If you didn't request this, please ignore this email.
            </div>

            <p>Or copy and paste this link into your browser:</p>
            <p style="word-break: break-all; color: #667eea;">${resetUrl}</p>

            <p>Best regards,<br>The Terminal Pricing Team</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Terminal Pricing. All rights reserved.</p>
            <p>This is an automated message, please do not reply.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
      Password Reset Request

      Hi ${username},

      We received a request to reset your password for your Terminal Pricing account.

      Click the link below to reset your password:
      ${resetUrl}

      This link will expire in 1 hour.

      If you didn't request this, please ignore this email.

      Best regards,
      The Terminal Pricing Team
    `;

    return this.sendEmail(email, 'Reset Your Password - Terminal Pricing', html, text);
  }

  // Email Verification
  async sendEmailVerification(email: string, verificationToken: string, username: string) {
    const verifyUrl = `${process.env.FRONTEND_APP_URL}/verify-email?token=${verificationToken}`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; padding: 12px 30px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✉️ Verify Your Email</h1>
          </div>
          <div class="content">
            <p>Hi <strong>${username}</strong>,</p>

            <p>Welcome to Terminal Pricing! Please verify your email address to complete your registration.</p>

            <center>
              <a href="${verifyUrl}" class="button">Verify Email</a>
            </center>

            <p>Or copy and paste this link into your browser:</p>
            <p style="word-break: break-all; color: #667eea;">${verifyUrl}</p>

            <p>Best regards,<br>The Terminal Pricing Team</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Terminal Pricing. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail(email, 'Verify Your Email - Terminal Pricing', html);
  }

  // Welcome Email
  async sendWelcomeEmail(email: string, username: string) {
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; padding: 12px 30px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .feature { background: white; padding: 15px; margin: 10px 0; border-radius: 5px; border-left: 4px solid #667eea; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Welcome to Terminal Pricing!</h1>
          </div>
          <div class="content">
            <p>Hi <strong>${username}</strong>,</p>

            <p>Your account has been successfully created! Get ready to experience professional cryptocurrency trading analytics.</p>

            <h3>What you can do now:</h3>

            <div class="feature">
              <strong>📊 Real-Time Charts</strong><br>
              Access professional trading charts with 26+ technical indicators
            </div>

            <div class="feature">
              <strong>🔍 Crypto Screener</strong><br>
              Filter and discover cryptocurrencies with custom criteria
            </div>

            <div class="feature">
              <strong>📈 Pattern Detection</strong><br>
              AI-powered chart pattern recognition
            </div>

            <div class="feature">
              <strong>🔔 Price Alerts</strong><br>
              Get notified when prices hit your targets
            </div>

            <center>
              <a href="${process.env.FRONTEND_APP_URL}/dashboard" class="button">Go to Dashboard</a>
            </center>

            <p>If you have any questions, feel free to reach out to our support team.</p>

            <p>Happy Trading!<br>The Terminal Pricing Team</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Terminal Pricing. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail(email, 'Welcome to Terminal Pricing! 🚀', html);
  }

  // 2FA Enabled Notification
  async send2FAEnabledEmail(email: string, username: string) {
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .success { background: #d1fae5; border-left: 4px solid #10b981; padding: 15px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔐 2FA Enabled Successfully</h1>
          </div>
          <div class="content">
            <p>Hi <strong>${username}</strong>,</p>

            <div class="success">
              ✅ Two-Factor Authentication has been enabled on your account.
            </div>

            <p>Your account security has been enhanced. You will now need to provide a verification code from your authenticator app when logging in.</p>

            <p><strong>What this means:</strong></p>
            <ul>
              <li>Extra layer of protection against unauthorized access</li>
              <li>More secure than password alone</li>
              <li>Required on every login</li>
            </ul>

            <p>If you didn't enable 2FA, please contact our support team immediately.</p>

            <p>Best regards,<br>The Terminal Pricing Team</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Terminal Pricing. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail(email, 'Two-Factor Authentication Enabled - Terminal Pricing', html);
  }

  // Alert Notification
  async sendAlertNotification(
    email: string,
    username: string,
    alertType: string,
    symbol: string,
    message: string
  ) {
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .alert { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; font-size: 16px; }
          .button { display: inline-block; padding: 12px 30px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔔 Price Alert Triggered</h1>
          </div>
          <div class="content">
            <p>Hi <strong>${username}</strong>,</p>

            <div class="alert">
              <strong>${symbol}</strong> - ${alertType}<br>
              ${message}
            </div>

            <center>
              <a href="${process.env.FRONTEND_APP_URL}/dashboard?symbol=${symbol}" class="button">View Chart</a>
            </center>

            <p>Check your dashboard for more details and latest prices.</p>

            <p>Best regards,<br>The Terminal Pricing Team</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Terminal Pricing. All rights reserved.</p>
            <p><a href="${process.env.FRONTEND_APP_URL}/settings">Manage alert settings</a></p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail(email, `Alert: ${symbol} - ${alertType}`, html);
  }
}
