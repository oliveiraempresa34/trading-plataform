import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateCoinPickDto } from './dto/create-coin-pick.dto';
import { CreateMarketReportDto } from './dto/create-market-report.dto';
import { CreateFeaturedProjectDto } from './dto/create-featured-project.dto';

@Injectable()
export class ResearchHubService {
  private readonly logger = new Logger(ResearchHubService.name);

  constructor(private readonly prisma: PrismaService) {}

  // ==================== COIN PICKS ====================

  /**
   * Get published coin picks
   */
  async getCoinPicks(limit: number = 20) {
    try {
      return await this.prisma.coinPick.findMany({
        where: {
          isPublished: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
        take: limit,
      });
    } catch (error) {
      this.logger.error(`Error fetching coin picks: ${error.message}`);
      throw error;
    }
  }

  /**
   * Create a new coin pick (admin)
   */
  async createCoinPick(createCoinPickDto: CreateCoinPickDto) {
    try {
      const coinPick = await this.prisma.coinPick.create({
        data: {
          symbol: createCoinPickDto.symbol.toUpperCase(),
          name: createCoinPickDto.name,
          analysis: createCoinPickDto.analysis,
          entryPrice: createCoinPickDto.entryPrice,
          targetPrice: createCoinPickDto.targetPrice,
          stopLoss: createCoinPickDto.stopLoss,
          riskLevel: createCoinPickDto.riskLevel,
          isPublished: createCoinPickDto.isPublished,
          tags: createCoinPickDto.tags,
        },
      });

      this.logger.log(`Coin pick created: ${coinPick.id}`);
      return coinPick;
    } catch (error) {
      this.logger.error(`Error creating coin pick: ${error.message}`);
      throw error;
    }
  }

  /**
   * Update a coin pick (admin)
   */
  async updateCoinPick(id: number, updateData: Partial<CreateCoinPickDto>) {
    try {
      const coinPick = await this.prisma.coinPick.findUnique({
        where: { id },
      });

      if (!coinPick) {
        throw new NotFoundException('Coin pick not found');
      }

      const updated = await this.prisma.coinPick.update({
        where: { id },
        data: updateData as any,
      });

      this.logger.log(`Coin pick updated: ${id}`);
      return updated;
    } catch (error) {
      this.logger.error(`Error updating coin pick: ${error.message}`);
      throw error;
    }
  }

  /**
   * Delete a coin pick (admin)
   */
  async deleteCoinPick(id: number) {
    try {
      const coinPick = await this.prisma.coinPick.findUnique({
        where: { id },
      });

      if (!coinPick) {
        throw new NotFoundException('Coin pick not found');
      }

      await this.prisma.coinPick.delete({
        where: { id },
      });

      this.logger.log(`Coin pick deleted: ${id}`);
      return { message: 'Coin pick deleted successfully' };
    } catch (error) {
      this.logger.error(`Error deleting coin pick: ${error.message}`);
      throw error;
    }
  }

  // ==================== WHALE TRANSACTIONS ====================

  /**
   * Get whale transactions
   */
  async getWhaleTransactions(limit: number = 50, highlighted: boolean = false) {
    try {
      const where: any = {};

      if (highlighted) {
        where.isHighlighted = true;
      }

      return await this.prisma.whaleTransaction.findMany({
        where,
        orderBy: {
          timestamp: 'desc',
        },
        take: limit,
      });
    } catch (error) {
      this.logger.error(`Error fetching whale transactions: ${error.message}`);
      throw error;
    }
  }

  /**
   * Highlight a whale transaction (admin)
   */
  async highlightTransaction(id: number, isHighlighted: boolean) {
    try {
      const updated = await this.prisma.whaleTransaction.update({
        where: { id },
        data: { isHighlighted },
      });

      this.logger.log(`Whale transaction highlight status updated: ${id}`);
      return updated;
    } catch (error) {
      this.logger.error(`Error updating whale transaction: ${error.message}`);
      throw error;
    }
  }

  // ==================== MARKET REPORTS ====================

  /**
   * Get published market reports
   */
  async getMarketReports(category?: string, limit: number = 20) {
    try {
      const where: any = {
        isPublished: true,
      };

      if (category) {
        where.category = category;
      }

      return await this.prisma.marketReport.findMany({
        where,
        orderBy: {
          publishedAt: 'desc',
        },
        take: limit,
      });
    } catch (error) {
      this.logger.error(`Error fetching market reports: ${error.message}`);
      throw error;
    }
  }

  /**
   * Create a new market report (admin)
   */
  async createMarketReport(createMarketReportDto: CreateMarketReportDto) {
    try {
      const report = await this.prisma.marketReport.create({
        data: {
          title: createMarketReportDto.title,
          content: createMarketReportDto.content,
          summary: createMarketReportDto.summary,
          author: createMarketReportDto.author,
          category: createMarketReportDto.category,
          isPublished: createMarketReportDto.isPublished,
          tags: createMarketReportDto.tags,
          publishedAt: createMarketReportDto.isPublished ? new Date() : null,
        },
      });

      this.logger.log(`Market report created: ${report.id}`);
      return report;
    } catch (error) {
      this.logger.error(`Error creating market report: ${error.message}`);
      throw error;
    }
  }

  /**
   * Update a market report (admin)
   */
  async updateMarketReport(id: number, updateData: Partial<CreateMarketReportDto>) {
    try {
      const report = await this.prisma.marketReport.findUnique({
        where: { id },
      });

      if (!report) {
        throw new NotFoundException('Market report not found');
      }

      const updated = await this.prisma.marketReport.update({
        where: { id },
        data: updateData as any,
      });

      this.logger.log(`Market report updated: ${id}`);
      return updated;
    } catch (error) {
      this.logger.error(`Error updating market report: ${error.message}`);
      throw error;
    }
  }

  // ==================== VALUATION COMPARISONS ====================

  /**
   * Get valuation comparisons
   */
  async getValuationComparisons(category?: string) {
    try {
      const where: any = {};

      if (category) {
        where.category = category;
      }

      return await this.prisma.valuationComparison.findMany({
        where,
        orderBy: {
          createdAt: 'desc',
        },
      });
    } catch (error) {
      this.logger.error(`Error fetching valuation comparisons: ${error.message}`);
      throw error;
    }
  }

  /**
   * Create a valuation comparison (admin)
   */
  async createComparison(data: {
    symbol: string;
    name: string;
    marketCap: number;
    priceToSales?: number;
    priceToEarnings?: number;
    category?: string;
    metrics?: any;
  }) {
    try {
      const comparison = await this.prisma.valuationComparison.create({
        data: {
          symbol: data.symbol.toUpperCase(),
          name: data.name,
          marketCap: data.marketCap,
          priceToSales: data.priceToSales,
          priceToEarnings: data.priceToEarnings,
          category: data.category,
          metrics: data.metrics as any,
        },
      });

      this.logger.log(`Valuation comparison created: ${comparison.id}`);
      return comparison;
    } catch (error) {
      this.logger.error(`Error creating valuation comparison: ${error.message}`);
      throw error;
    }
  }

  // ==================== FEATURED PROJECTS ====================

  /**
   * Get featured projects
   */
  async getFeaturedProjects(limit: number = 10) {
    try {
      return await this.prisma.featuredProject.findMany({
        where: {
          isFeatured: true,
        },
        orderBy: {
          displayOrder: 'asc',
        },
        take: limit,
      });
    } catch (error) {
      this.logger.error(`Error fetching featured projects: ${error.message}`);
      throw error;
    }
  }

  /**
   * Create a featured project (admin)
   */
  async createFeaturedProject(createFeaturedProjectDto: CreateFeaturedProjectDto) {
    try {
      const project = await this.prisma.featuredProject.create({
        data: {
          name: createFeaturedProjectDto.name,
          symbol: createFeaturedProjectDto.symbol.toUpperCase(),
          description: createFeaturedProjectDto.description,
          website: createFeaturedProjectDto.website,
          logoUrl: createFeaturedProjectDto.logoUrl,
          category: createFeaturedProjectDto.category,
          marketCap: createFeaturedProjectDto.marketCap,
          displayOrder: createFeaturedProjectDto.displayOrder,
          isFeatured: createFeaturedProjectDto.isFeatured,
          highlights: createFeaturedProjectDto.highlights,
        },
      });

      this.logger.log(`Featured project created: ${project.id}`);
      return project;
    } catch (error) {
      this.logger.error(`Error creating featured project: ${error.message}`);
      throw error;
    }
  }
}
