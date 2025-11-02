import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePublishedChartDto, UpdatePublishedChartDto, QueryPublishedChartsDto } from './dto/published-chart.dto';

@Injectable()
export class PublishedChartsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreatePublishedChartDto, authorId: string, authorName: string) {
    return this.prisma.publishedChart.create({
      data: {
        ...dto,
        // Provide defaults for required Json fields
        overlays: dto.overlays || [],
        indicators: dto.indicators || [],
        settings: dto.settings || {},
        authorId,
        authorName,
        publishedAt: dto.isPublished ? new Date() : null,
      },
    });
  }

  async getAll(query: QueryPublishedChartsDto) {
    const {
      symbol,
      pattern,
      patternTags,
      signalType,
      search,
      sortBy = 'publishedAt',
      sortOrder = 'desc',
      page = 1,
      limit = 20
    } = query;

    const where: any = {};

    if (symbol) {
      where.symbol = symbol;
    }

    if (pattern) {
      where.pattern = pattern;
    }

    if (patternTags && patternTags.length > 0) {
      where.patternTags = {
        hasSome: patternTags,
      };
    }

    if (signalType) {
      where.signalType = signalType;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { analysis: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.publishedChart.findMany({
        where,
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.publishedChart.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getPublicCharts(query: QueryPublishedChartsDto) {
    const {
      symbol,
      pattern,
      patternTags,
      signalType,
      search,
      sortBy = 'publishedAt',
      sortOrder = 'desc',
      page = 1,
      limit = 20
    } = query;

    const where: any = {
      isActive: true,
      isPublished: true,
      OR: [
        { expiresAt: null },
        { expiresAt: { gte: new Date() } },
      ],
    };

    if (symbol) {
      where.symbol = symbol;
    }

    if (pattern) {
      where.pattern = pattern;
    }

    if (patternTags && patternTags.length > 0) {
      where.patternTags = {
        hasSome: patternTags,
      };
    }

    if (signalType) {
      where.signalType = signalType;
    }

    if (search) {
      where.AND = [
        ...(where.AND || []),
        {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
            { analysis: { contains: search, mode: 'insensitive' } },
          ],
        },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.publishedChart.findMany({
        where,
        orderBy: [
          { isPinned: 'desc' },
          { priority: 'desc' },
          { [sortBy]: sortOrder },
        ],
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          title: true,
          description: true,
          symbol: true,
          timeframe: true,
          overlays: true,
          indicators: true,
          settings: true,
          klineData: true,
          analysis: true,
          keyPoints: true,
          targetPrice: true,
          stopLoss: true,
          riskReward: true,
          pattern: true,
          patternTags: true,
          signalType: true,
          isPinned: true,
          thumbnail: true,
          authorName: true,
          publishedAt: true,
          viewCount: true,
          likeCount: true,
        },
      }),
      this.prisma.publishedChart.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getDashboardCharts(limit: number = 5) {
    return this.prisma.publishedChart.findMany({
      where: {
        isActive: true,
        isPublished: true,
        showOnDashboard: true,
        OR: [
          { expiresAt: null },
          { expiresAt: { gte: new Date() } },
        ],
      },
      orderBy: [
        { isPinned: 'desc' },
        { priority: 'desc' },
        { publishedAt: 'desc' },
      ],
      take: limit,
      select: {
        id: true,
        title: true,
        description: true,
        symbol: true,
        timeframe: true,
        thumbnail: true,
        pattern: true,
        patternTags: true,
        signalType: true,
        isPinned: true,
        publishedAt: true,
        viewCount: true,
        likeCount: true,
      },
    });
  }

  async getLoginCharts() {
    return this.prisma.publishedChart.findMany({
      where: {
        isActive: true,
        isPublished: true,
        showOnLogin: true,
        OR: [
          { expiresAt: null },
          { expiresAt: { gte: new Date() } },
        ],
      },
      orderBy: [
        { priority: 'desc' },
        { publishedAt: 'desc' },
      ],
      take: 5,
      select: {
        id: true,
        title: true,
        description: true,
        symbol: true,
        timeframe: true,
        overlays: true,
        indicators: true,
        settings: true,
        klineData: true,
        analysis: true,
        keyPoints: true,
        pattern: true,
        signalType: true,
        thumbnail: true,
        publishedAt: true,
      },
    });
  }

  async getById(id: string) {
    const chart = await this.prisma.publishedChart.findUnique({
      where: { id },
    });

    if (!chart) {
      throw new NotFoundException('Chart not found');
    }

    return chart;
  }

  async getPublicChartById(id: string) {
    const chart = await this.prisma.publishedChart.findFirst({
      where: {
        id,
        isActive: true,
        isPublished: true,
        OR: [
          { expiresAt: null },
          { expiresAt: { gte: new Date() } },
        ],
      },
      select: {
        id: true,
        title: true,
        description: true,
        symbol: true,
        timeframe: true,
        overlays: true,
        indicators: true,
        settings: true,
        klineData: true,
        analysis: true,
        keyPoints: true,
        targetPrice: true,
        stopLoss: true,
        riskReward: true,
        pattern: true,
        patternTags: true,
        signalType: true,
        isPinned: true,
        thumbnail: true,
        authorName: true,
        publishedAt: true,
        viewCount: true,
        likeCount: true,
      },
    });

    if (!chart) {
      throw new NotFoundException('Chart not found');
    }

    return chart;
  }

  async update(id: string, dto: UpdatePublishedChartDto) {
    await this.getById(id);

    return this.prisma.publishedChart.update({
      where: { id },
      data: dto,
    });
  }

  async delete(id: string) {
    await this.getById(id);

    return this.prisma.publishedChart.delete({
      where: { id },
    });
  }

  async publish(id: string) {
    await this.getById(id);

    return this.prisma.publishedChart.update({
      where: { id },
      data: {
        isPublished: true,
        publishedAt: new Date(),
      },
    });
  }

  async unpublish(id: string) {
    await this.getById(id);

    return this.prisma.publishedChart.update({
      where: { id },
      data: {
        isPublished: false,
      },
    });
  }

  async toggleActive(id: string) {
    const chart = await this.getById(id);

    return this.prisma.publishedChart.update({
      where: { id },
      data: {
        isActive: !chart.isActive,
      },
    });
  }

  async incrementView(id: string) {
    // Also create interaction record
    await this.prisma.chartInteraction.create({
      data: {
        chartId: id,
        action: 'view',
      },
    });

    return this.prisma.publishedChart.update({
      where: { id },
      data: {
        viewCount: {
          increment: 1,
        },
      },
    });
  }

  async toggleLike(id: string, userId?: string) {
    // Check if user already liked
    const existingLike = userId ? await this.prisma.chartInteraction.findFirst({
      where: {
        chartId: id,
        userId,
        action: 'like',
      },
    }) : null;

    if (existingLike) {
      // Unlike
      await this.prisma.chartInteraction.delete({
        where: { id: existingLike.id },
      });

      return this.prisma.publishedChart.update({
        where: { id },
        data: {
          likeCount: {
            decrement: 1,
          },
        },
      });
    } else {
      // Like
      await this.prisma.chartInteraction.create({
        data: {
          chartId: id,
          userId,
          action: 'like',
        },
      });

      return this.prisma.publishedChart.update({
        where: { id },
        data: {
          likeCount: {
            increment: 1,
          },
        },
      });
    }
  }

  async getPatterns() {
    const charts = await this.prisma.publishedChart.findMany({
      where: {
        isActive: true,
        isPublished: true,
        pattern: { not: null },
      },
      select: {
        pattern: true,
      },
      distinct: ['pattern'],
    });

    return charts.map(c => c.pattern).filter(Boolean);
  }

  async getStatistics() {
    const [total, published, byPattern, bySignal] = await Promise.all([
      this.prisma.publishedChart.count(),
      this.prisma.publishedChart.count({ where: { isPublished: true } }),
      this.prisma.publishedChart.groupBy({
        by: ['pattern'],
        where: {
          isActive: true,
          isPublished: true,
          pattern: { not: null },
        },
        _count: true,
      }),
      this.prisma.publishedChart.groupBy({
        by: ['signalType'],
        where: {
          isActive: true,
          isPublished: true,
          signalType: { not: null },
        },
        _count: true,
      }),
    ]);

    return {
      total,
      published,
      byPattern,
      bySignal,
    };
  }
}
