import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateAlertDto } from './dto/create-alert.dto';
import { UpdateAlertDto } from './dto/update-alert.dto';
import { Decimal } from '@prisma/client/runtime/library';
import { ChartPattern } from '@prisma/client';

@Injectable()
export class AlertsService {
  private readonly logger = new Logger(AlertsService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Create a new alert
   */
  async create(userId: string, createAlertDto: CreateAlertDto) {
    try {
      const alert = await this.prisma.alert.create({
        data: {
          userId,
          symbol: createAlertDto.symbol.toUpperCase(),
          alertType: createAlertDto.alertType,
          targetPrice: createAlertDto.targetPrice,
          priceCondition: createAlertDto.priceCondition,
          targetVolume: createAlertDto.targetVolume,
          patterns: (createAlertDto.patterns || []) as ChartPattern[],
          indicatorAlerts: createAlertDto.indicatorAlerts as any,
          message: createAlertDto.message,
          notifyWeb: createAlertDto.notifyWeb,
          notifyEmail: createAlertDto.notifyEmail,
          isActive: true,
          isTriggered: false,
        },
      });

      this.logger.log(`Alert created: ${alert.id} for user ${userId}`);
      return alert;
    } catch (error) {
      this.logger.error(`Error creating alert: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get all alerts for a user
   */
  async getUserAlerts(userId: string, includeTriggered: boolean = false) {
    try {
      const where: any = { userId };

      if (!includeTriggered) {
        where.isTriggered = false;
      }

      const alerts = await this.prisma.alert.findMany({
        where,
        orderBy: {
          createdAt: 'desc',
        },
      });

      return alerts;
    } catch (error) {
      this.logger.error(`Error fetching user alerts: ${error.message}`);
      throw error;
    }
  }

  /**
   * Update an alert
   */
  async updateAlert(alertId: string, userId: string, updateAlertDto: UpdateAlertDto) {
    try {
      // Check if alert belongs to user
      const existingAlert = await this.prisma.alert.findFirst({
        where: {
          id: alertId,
          userId,
        },
      });

      if (!existingAlert) {
        throw new NotFoundException('Alert not found');
      }

      const updateData: any = {};

      if (updateAlertDto.symbol !== undefined) {
        updateData.symbol = updateAlertDto.symbol.toUpperCase();
      }
      if (updateAlertDto.alertType !== undefined) {
        updateData.alertType = updateAlertDto.alertType;
      }
      if (updateAlertDto.targetPrice !== undefined) {
        updateData.targetPrice = updateAlertDto.targetPrice;
      }
      if (updateAlertDto.priceCondition !== undefined) {
        updateData.priceCondition = updateAlertDto.priceCondition;
      }
      if (updateAlertDto.targetVolume !== undefined) {
        updateData.targetVolume = updateAlertDto.targetVolume;
      }
      if (updateAlertDto.patterns !== undefined) {
        updateData.patterns = updateAlertDto.patterns;
      }
      if (updateAlertDto.indicatorAlerts !== undefined) {
        updateData.indicatorAlerts = updateAlertDto.indicatorAlerts;
      }
      if (updateAlertDto.message !== undefined) {
        updateData.message = updateAlertDto.message;
      }
      if (updateAlertDto.notifyWeb !== undefined) {
        updateData.notifyWeb = updateAlertDto.notifyWeb;
      }
      if (updateAlertDto.notifyEmail !== undefined) {
        updateData.notifyEmail = updateAlertDto.notifyEmail;
      }

      const alert = await this.prisma.alert.update({
        where: { id: alertId },
        data: updateData,
      });

      this.logger.log(`Alert updated: ${alertId}`);
      return alert;
    } catch (error) {
      this.logger.error(`Error updating alert: ${error.message}`);
      throw error;
    }
  }

  /**
   * Delete an alert
   */
  async deleteAlert(alertId: string, userId: string) {
    try {
      // Check if alert belongs to user
      const existingAlert = await this.prisma.alert.findFirst({
        where: {
          id: alertId,
          userId,
        },
      });

      if (!existingAlert) {
        throw new NotFoundException('Alert not found');
      }

      await this.prisma.alert.delete({
        where: { id: alertId },
      });

      this.logger.log(`Alert deleted: ${alertId}`);
      return { message: 'Alert deleted successfully' };
    } catch (error) {
      this.logger.error(`Error deleting alert: ${error.message}`);
      throw error;
    }
  }

  /**
   * Check if any alerts should be triggered
   */
  async checkAlerts(marketData: { symbol: string; price: number; volume: number }) {
    try {
      const alerts = await this.prisma.alert.findMany({
        where: {
          symbol: marketData.symbol,
          isActive: true,
          isTriggered: false,
        },
      });

      const triggeredAlerts = [];

      for (const alert of alerts) {
        let shouldTrigger = false;

        // Check price alerts
        if (alert.alertType === 'PRICE' && alert.targetPrice && alert.priceCondition) {
          const targetPrice = alert.targetPrice instanceof Decimal ? alert.targetPrice.toNumber() : Number(alert.targetPrice);
          switch (alert.priceCondition) {
            case 'ABOVE':
              shouldTrigger = marketData.price > targetPrice;
              break;
            case 'BELOW':
              shouldTrigger = marketData.price < targetPrice;
              break;
            case 'CROSSES_ABOVE':
              // Would need previous price to check crossing
              shouldTrigger = marketData.price > targetPrice;
              break;
            case 'CROSSES_BELOW':
              // Would need previous price to check crossing
              shouldTrigger = marketData.price < targetPrice;
              break;
          }
        }

        // Check volume alerts
        if (alert.alertType === 'VOLUME' && alert.targetVolume) {
          const targetVolume = alert.targetVolume instanceof Decimal ? alert.targetVolume.toNumber() : Number(alert.targetVolume);
          shouldTrigger = marketData.volume > targetVolume;
        }

        if (shouldTrigger) {
          await this.triggerAlert(alert.id);
          triggeredAlerts.push(alert);
        }
      }

      if (triggeredAlerts.length > 0) {
        this.logger.log(`Triggered ${triggeredAlerts.length} alerts for ${marketData.symbol}`);
      }

      return triggeredAlerts;
    } catch (error) {
      this.logger.error(`Error checking alerts: ${error.message}`);
      return [];
    }
  }

  /**
   * Mark an alert as triggered
   */
  async triggerAlert(alertId: string) {
    try {
      await this.prisma.alert.update({
        where: { id: alertId },
        data: {
          isTriggered: true,
          triggeredAt: new Date(),
        },
      });

      this.logger.log(`Alert triggered: ${alertId}`);
    } catch (error) {
      this.logger.error(`Error triggering alert: ${error.message}`);
    }
  }
}
