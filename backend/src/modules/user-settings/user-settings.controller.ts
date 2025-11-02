import {
  Controller,
  Get,
  Put,
  Post,
  Delete,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import { UserSettingsService } from './user-settings.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  UpdateUserSettingsDto,
  UpdateProfileDto,
  ChangePasswordDto,
  ChangeEmailDto,
  ForgotPasswordDto,
  ResetPasswordDto,
} from './dto/update-user-settings.dto';

@Controller('user-settings')
export class UserSettingsController {
  constructor(private readonly userSettingsService: UserSettingsService) {}

  // Get user settings
  @Get('settings')
  @UseGuards(JwtAuthGuard)
  async getSettings(@Request() req) {
    return this.userSettingsService.getSettings(req.user.id);
  }

  // Update user settings
  @Put('settings')
  @UseGuards(JwtAuthGuard)
  async updateSettings(@Request() req, @Body() dto: UpdateUserSettingsDto) {
    return this.userSettingsService.updateSettings(req.user.id, dto);
  }

  // Get user profile
  @Get('profile')
  @UseGuards(JwtAuthGuard)
  async getProfile(@Request() req) {
    return this.userSettingsService.getProfile(req.user.id);
  }

  // Update user profile
  @Put('profile')
  @UseGuards(JwtAuthGuard)
  async updateProfile(@Request() req, @Body() dto: UpdateProfileDto) {
    return this.userSettingsService.updateProfile(req.user.id, dto);
  }

  // Change password
  @Post('change-password')
  @UseGuards(JwtAuthGuard)
  async changePassword(@Request() req, @Body() dto: ChangePasswordDto) {
    return this.userSettingsService.changePassword(req.user.id, dto);
  }

  // Change email
  @Post('change-email')
  @UseGuards(JwtAuthGuard)
  async changeEmail(@Request() req, @Body() dto: ChangeEmailDto) {
    return this.userSettingsService.changeEmail(req.user.id, dto);
  }

  // Forgot password (public)
  @Post('forgot-password')
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.userSettingsService.forgotPassword(dto);
  }

  // Reset password (public)
  @Post('reset-password')
  async resetPassword(@Body() dto: ResetPasswordDto) {
    return this.userSettingsService.resetPassword(dto);
  }

  // Delete account
  @Delete('account')
  @UseGuards(JwtAuthGuard)
  async deleteAccount(@Request() req, @Body('password') password: string) {
    return this.userSettingsService.deleteAccount(req.user.id, password);
  }
}
