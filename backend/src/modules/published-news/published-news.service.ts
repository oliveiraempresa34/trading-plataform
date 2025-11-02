import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePublishedNewsDto, UpdatePublishedNewsDto, QueryPublishedNewsDto } from './dto/published-news.dto';

@Injectable()
export class PublishedNewsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreatePublishedNewsDto, authorId: string, authorName: string) {
    return this.prisma.publishedNews.create({
      data: {
        ...dto,
        authorId,
        authorName,
        publishedAt: dto.isPublished ? new Date() : null,
      },
    });
  }

  async getAll(query: QueryPublishedNewsDto) {
    const { category, search, sortBy = 'createdAt', sortOrder = 'desc', page = 1, limit = 20 } = query;

    const where: any = {};

    if (category) {
      where.category = category;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { subtitle: { contains: search, mode: 'insensitive' } },
        { excerpt: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.publishedNews.findMany({
        where,
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.publishedNews.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getPublicNews(query: QueryPublishedNewsDto) {
    const { category, search, sortBy = 'publishedAt', sortOrder = 'desc', page = 1, limit = 20 } = query;

    const where: any = {
      isPublished: true,
      OR: [
        { expiresAt: null },
        { expiresAt: { gte: new Date() } },
      ],
    };

    if (category) {
      where.category = category;
    }

    if (search) {
      where.AND = [
        ...(where.AND || []),
        {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { subtitle: { contains: search, mode: 'insensitive' } },
            { excerpt: { contains: search, mode: 'insensitive' } },
          ],
        },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.publishedNews.findMany({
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
          subtitle: true,
          contentType: true,
          sourceUrl: true,
          htmlContent: true,
          thumbnail: true,
          excerpt: true,
          category: true,
          tags: true,
          relatedSymbols: true,
          isPinned: true,
          authorName: true,
          publishedAt: true,
          viewCount: true,
        },
      }),
      this.prisma.publishedNews.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getDashboardNews(limit: number = 5) {
    return this.prisma.publishedNews.findMany({
      where: {
        isPublished: true,
        showInDashboard: true,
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
        subtitle: true,
        contentType: true,
        sourceUrl: true,
        thumbnail: true,
        excerpt: true,
        category: true,
        isPinned: true,
        publishedAt: true,
      },
    });
  }

  async getById(id: string) {
    const news = await this.prisma.publishedNews.findUnique({
      where: { id },
    });

    if (!news) {
      throw new NotFoundException('News not found');
    }

    return news;
  }

  async getPublicNewsById(id: string) {
    const news = await this.prisma.publishedNews.findFirst({
      where: {
        id,
        isPublished: true,
        OR: [
          { expiresAt: null },
          { expiresAt: { gte: new Date() } },
        ],
      },
      select: {
        id: true,
        title: true,
        subtitle: true,
        contentType: true,
        sourceUrl: true,
        htmlContent: true,
        thumbnail: true,
        excerpt: true,
        category: true,
        tags: true,
        relatedSymbols: true,
        isPinned: true,
        authorName: true,
        publishedAt: true,
        viewCount: true,
      },
    });

    if (!news) {
      throw new NotFoundException('News not found');
    }

    return news;
  }

  async update(id: string, dto: UpdatePublishedNewsDto) {
    await this.getById(id);

    return this.prisma.publishedNews.update({
      where: { id },
      data: dto,
    });
  }

  async delete(id: string) {
    await this.getById(id);

    return this.prisma.publishedNews.delete({
      where: { id },
    });
  }

  async publish(id: string) {
    await this.getById(id);

    return this.prisma.publishedNews.update({
      where: { id },
      data: {
        isPublished: true,
        publishedAt: new Date(),
      },
    });
  }

  async unpublish(id: string) {
    await this.getById(id);

    return this.prisma.publishedNews.update({
      where: { id },
      data: {
        isPublished: false,
      },
    });
  }

  async incrementView(id: string) {
    return this.prisma.publishedNews.update({
      where: { id },
      data: {
        viewCount: {
          increment: 1,
        },
      },
    });
  }
}
