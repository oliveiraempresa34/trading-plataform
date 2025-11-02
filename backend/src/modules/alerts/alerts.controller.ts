import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam, ApiQuery } from '@nestjs/swagger';
import { AlertsService } from './alerts.service';
import { CreateAlertDto } from './dto/create-alert.dto';
import { UpdateAlertDto } from './dto/update-alert.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Alerts')
@Controller('alerts')
export class AlertsController {
  constructor(private readonly alertsService: AlertsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new alert (requires authentication)' })
  async createAlert(@Request() req, @Body() createAlertDto: CreateAlertDto) {
    return this.alertsService.create(req.user.id, createAlertDto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all alerts for the authenticated user' })
  @ApiQuery({ name: 'includeTriggered', required: false, description: 'Include triggered alerts', example: false })
  async getUserAlerts(@Request() req, @Query('includeTriggered') includeTriggered?: string) {
    const includeTriggeredBool = includeTriggered === 'true';
    return this.alertsService.getUserAlerts(req.user.id, includeTriggeredBool);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update an alert' })
  @ApiParam({ name: 'id', description: 'Alert ID' })
  async updateAlert(
    @Request() req,
    @Param('id') id: string,
    @Body() updateAlertDto: UpdateAlertDto,
  ) {
    return this.alertsService.updateAlert(id, req.user.id, updateAlertDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete an alert' })
  @ApiParam({ name: 'id', description: 'Alert ID' })
  async deleteAlert(@Request() req, @Param('id') id: string) {
    return this.alertsService.deleteAlert(id, req.user.id);
  }
}
