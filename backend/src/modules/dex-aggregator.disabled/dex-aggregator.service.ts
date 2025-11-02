import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateConfigDto } from './dto/create-config.dto';
import { UpdateConfigDto } from './dto/update-config.dto';

interface QuoteResult {
  provider: string;
  fromToken: string;
  toToken: string;
  fromAmount: number;
  toAmount: number;
  estimatedGas: number;
  route: string[];
  priceImpact: number;
}

interface BestRouteResult {
  bestProvider: string;
  bestQuote: QuoteResult;
  allQuotes: QuoteResult[];
}

@Injectable()
export class DexAggregatorService {
  private readonly logger = new Logger(DexAggregatorService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Get swap quote from DEX aggregators
   */
  async getQuote(fromToken: string, toToken: string, amount: number): Promise<QuoteResult | null> {
    try {
      const providers = await this.getProviders();

      if (providers.length === 0) {
        this.logger.warn('No enabled DEX providers found');
        return null;
      }

      // Get quote from the highest priority provider
      const topProvider = providers[0];

      // Mock quote calculation (in production, this would call the actual DEX API)
      const mockQuote: QuoteResult = {
        provider: topProvider.provider,
        fromToken,
        toToken,
        fromAmount: amount,
        toAmount: amount * 0.98, // Mock 2% slippage
        estimatedGas: 150000,
        route: [fromToken, toToken],
        priceImpact: 0.02,
      };

      // Log transaction
      await this.logTransaction({
        provider: topProvider.provider,
        fromToken,
        toToken,
        fromAmount: amount,
        toAmount: mockQuote.toAmount,
        status: 'QUOTE',
      });

      return mockQuote;
    } catch (error) {
      this.logger.error(`Error getting quote: ${error.message}`);
      return null;
    }
  }

  /**
   * Find best route across multiple DEXes
   */
  async getBestRoute(fromToken: string, toToken: string, amount: number): Promise<BestRouteResult | null> {
    try {
      const providers = await this.getProviders();

      if (providers.length === 0) {
        this.logger.warn('No enabled DEX providers found');
        return null;
      }

      const quotes: QuoteResult[] = [];

      // Get quotes from all enabled providers
      for (const provider of providers) {
        // Mock quote calculation (in production, this would call actual DEX APIs)
        const quote: QuoteResult = {
          provider: provider.provider,
          fromToken,
          toToken,
          fromAmount: amount,
          toAmount: amount * (0.96 + Math.random() * 0.04), // Mock varying rates
          estimatedGas: 150000 + Math.floor(Math.random() * 50000),
          route: [fromToken, toToken],
          priceImpact: 0.01 + Math.random() * 0.03,
        };

        quotes.push(quote);
      }

      // Find best quote (highest toAmount)
      const bestQuote = quotes.reduce((best, current) =>
        current.toAmount > best.toAmount ? current : best,
      );

      return {
        bestProvider: bestQuote.provider,
        bestQuote,
        allQuotes: quotes,
      };
    } catch (error) {
      this.logger.error(`Error finding best route: ${error.message}`);
      return null;
    }
  }

  /**
   * Get enabled providers sorted by priority
   */
  async getProviders() {
    try {
      const providers = await this.prisma.dexAggregatorConfig.findMany({
        where: {
          isEnabled: true,
        },
        orderBy: {
          priority: 'desc',
        },
      });

      return providers;
    } catch (error) {
      this.logger.error(`Error fetching providers: ${error.message}`);
      return [];
    }
  }

  /**
   * Create a new provider config (admin)
   */
  async createConfig(createConfigDto: CreateConfigDto) {
    try {
      const config = await this.prisma.dexAggregatorConfig.create({
        data: {
          provider: createConfigDto.provider,
          apiEndpoint: createConfigDto.apiEndpoint,
          apiKey: createConfigDto.apiKey,
          isEnabled: createConfigDto.isEnabled,
          priority: createConfigDto.priority,
          settings: createConfigDto.settings as any,
        },
      });

      this.logger.log(`DEX provider config created: ${config.provider}`);
      return config;
    } catch (error) {
      this.logger.error(`Error creating config: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get all provider configs (admin)
   */
  async getConfigs() {
    try {
      return await this.prisma.dexAggregatorConfig.findMany({
        orderBy: {
          priority: 'desc',
        },
      });
    } catch (error) {
      this.logger.error(`Error fetching configs: ${error.message}`);
      throw error;
    }
  }

  /**
   * Update a provider config (admin)
   */
  async updateConfig(id: number, updateConfigDto: UpdateConfigDto) {
    try {
      const config = await this.prisma.dexAggregatorConfig.findUnique({
        where: { id },
      });

      if (!config) {
        throw new NotFoundException('Provider config not found');
      }

      const updateData: any = {};

      if (updateConfigDto.provider !== undefined) {
        updateData.provider = updateConfigDto.provider;
      }
      if (updateConfigDto.apiEndpoint !== undefined) {
        updateData.apiEndpoint = updateConfigDto.apiEndpoint;
      }
      if (updateConfigDto.apiKey !== undefined) {
        updateData.apiKey = updateConfigDto.apiKey;
      }
      if (updateConfigDto.isEnabled !== undefined) {
        updateData.isEnabled = updateConfigDto.isEnabled;
      }
      if (updateConfigDto.priority !== undefined) {
        updateData.priority = updateConfigDto.priority;
      }
      if (updateConfigDto.settings !== undefined) {
        updateData.settings = updateConfigDto.settings;
      }

      const updated = await this.prisma.dexAggregatorConfig.update({
        where: { id },
        data: updateData,
      });

      this.logger.log(`DEX provider config updated: ${id}`);
      return updated;
    } catch (error) {
      this.logger.error(`Error updating config: ${error.message}`);
      throw error;
    }
  }

  /**
   * Delete a provider config (admin)
   */
  async deleteConfig(id: number) {
    try {
      const config = await this.prisma.dexAggregatorConfig.findUnique({
        where: { id },
      });

      if (!config) {
        throw new NotFoundException('Provider config not found');
      }

      await this.prisma.dexAggregatorConfig.delete({
        where: { id },
      });

      this.logger.log(`DEX provider config deleted: ${id}`);
      return { message: 'Provider config deleted successfully' };
    } catch (error) {
      this.logger.error(`Error deleting config: ${error.message}`);
      throw error;
    }
  }

  /**
   * Log a transaction
   */
  async logTransaction(data: {
    provider: string;
    fromToken: string;
    toToken: string;
    fromAmount: number;
    toAmount: number;
    status: string;
    txHash?: string;
    errorMessage?: string;
  }) {
    try {
      await this.prisma.transactionLog.create({
        data: {
          provider: data.provider,
          fromToken: data.fromToken,
          toToken: data.toToken,
          fromAmount: data.fromAmount,
          toAmount: data.toAmount,
          status: data.status,
          txHash: data.txHash,
          errorMessage: data.errorMessage,
        },
      });
    } catch (error) {
      this.logger.error(`Error logging transaction: ${error.message}`);
    }
  }
}
