import { Controller, Get, Post, Put, Body, UseGuards } from '@nestjs/common';
import { EmailService } from './email.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { IsString, IsNumber, IsBoolean, IsEmail } from 'class-validator';

class UpdateSmtpSettingsDto {
  @IsString()
  host: string;

  @IsNumber()
  port: number;

  @IsBoolean()
  secure: boolean;

  @IsString()
  username: string;

  @IsString()
  password: string;

  @IsEmail()
  fromEmail: string;

  @IsString()
  fromName: string;

  @IsBoolean()
  isEnabled: boolean;
}

class TestEmailDto {
  @IsEmail()
  testEmail: string;
}

@Controller('email')
@UseGuards(JwtAuthGuard, RolesGuard)
export class EmailController {
  constructor(private readonly emailService: EmailService) {}

  // Get SMTP settings (Admin only)
  @Get('smtp-settings')
  @Roles('ADMIN', 'SUPER_ADMIN')
  async getSmtpSettings() {
    const settings = await this.emailService.getSmtpSettings();

    if (!settings) {
      return null;
    }

    // Don't expose password in response
    const { password, ...safeSettings } = settings;
    return {
      ...safeSettings,
      passwordSet: !!password,
    };
  }

  // Update SMTP settings (Admin only)
  @Put('smtp-settings')
  @Roles('ADMIN', 'SUPER_ADMIN')
  async updateSmtpSettings(@Body() dto: UpdateSmtpSettingsDto) {
    const settings = await this.emailService.updateSmtpSettings(dto);

    // Don't expose password in response
    const { password, ...safeSettings } = settings;
    return {
      ...safeSettings,
      passwordSet: !!password,
      message: 'SMTP settings updated successfully',
    };
  }

  // Test SMTP connection (Admin only)
  @Post('test-smtp')
  @Roles('ADMIN', 'SUPER_ADMIN')
  async testSmtpConnection() {
    return this.emailService.testSmtpConnection();
  }

  // Send test email (Admin only)
  @Post('send-test')
  @Roles('ADMIN', 'SUPER_ADMIN')
  async sendTestEmail(@Body() dto: TestEmailDto) {
    const html = `
      <h1>Test Email from Terminal Pricing</h1>
      <p>This is a test email to verify your SMTP configuration is working correctly.</p>
      <p>If you received this email, your SMTP settings are configured properly!</p>
      <p><strong>Time sent:</strong> ${new Date().toISOString()}</p>
    `;

    return this.emailService.sendEmail(
      dto.testEmail,
      'Test Email - Terminal Pricing',
      html
    );
  }
}
