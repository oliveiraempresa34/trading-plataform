import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import { TwoFactorService } from './two-factor.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { EnableTwoFactorDto, VerifyTwoFactorDto } from './dto/two-factor.dto';

@Controller('two-factor')
@UseGuards(JwtAuthGuard)
export class TwoFactorController {
  constructor(private readonly twoFactorService: TwoFactorService) {}

  // Generate 2FA secret and QR code
  @Get('generate')
  async generateSecret(@Request() req) {
    return this.twoFactorService.generateSecret(req.user.id);
  }

  // Enable 2FA
  @Post('enable')
  async enable(@Request() req, @Body() dto: EnableTwoFactorDto) {
    return this.twoFactorService.enable(req.user.id, dto.secret, dto.token);
  }

  // Disable 2FA
  @Post('disable')
  async disable(@Request() req, @Body() dto: VerifyTwoFactorDto) {
    return this.twoFactorService.disable(req.user.id, dto.token);
  }

  // Verify 2FA token
  @Post('verify')
  async verify(@Request() req, @Body() dto: VerifyTwoFactorDto) {
    const isValid = await this.twoFactorService.verify(
      req.user.id,
      dto.token,
    );
    return { valid: isValid };
  }

  // Check if 2FA is enabled
  @Get('status')
  async status(@Request() req) {
    const enabled = await this.twoFactorService.isEnabled(req.user.id);
    return { enabled };
  }
}
