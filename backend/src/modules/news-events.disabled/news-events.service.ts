import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateNewsDto } from './dto/create-news.dto';
import { UpdateNewsDto } from './dto/update-news.dto';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { CreateNewsSourceDto } from './dto/create-news-source.dto';

@Injectable()
export class NewsEventsService {
  private readonly logger = new Logger(NewsEventsService.name);

  constructor(private readonly prisma: PrismaService) {}

  // ==================== NEWS ====================

  /**
   * Get news articles
   */
  async getNews(category?: string, tags?: string[], limit: number = 50) {
    try {
      const where: any = {};

      if (category) {
        where.category = category;
      }

      if (tags && tags.length > 0) {
        where.tags = {
          hasSome: tags,
        };
      }

      return await this.prisma.news.findMany({
        where,
        orderBy: {
          publishedAt: 'desc',
        },
        take: limit,
      });
    } catch (error) {
      this.logger.error(`Error fetching news: ${error.message}`);
      throw error;
    }
  }

  /**
   * Create a news article (admin)
   */
  async createNews(createNewsDto: CreateNewsDto) {
    try {
      const news = await this.prisma.news.create({
        data: {
          title: createNewsDto.title,
          content: createNewsDto.content,
          sourceUrl: createNewsDto.sourceUrl,
          source: createNewsDto.source,
          category: createNewsDto.category,
          imageUrl: createNewsDto.imageUrl,
          isEditorPick: createNewsDto.isEditorPick,
          tags: createNewsDto.tags,
          publishedAt: new Date(),
        },
      });

      this.logger.log(`News article created: ${news.id}`);
      return news;
    } catch (error) {
      this.logger.error(`Error creating news: ${error.message}`);
      throw error;
    }
  }

  /**
   * Update a news article (admin)
   */
  async updateNews(id: number, updateNewsDto: UpdateNewsDto) {
    try {
      const news = await this.prisma.news.findUnique({
        where: { id },
      });

      if (!news) {
        throw new NotFoundException('News article not found');
      }

      const updated = await this.prisma.news.update({
        where: { id },
        data: updateNewsDto as any,
      });

      this.logger.log(`News article updated: ${id}`);
      return updated;
    } catch (error) {
      this.logger.error(`Error updating news: ${error.message}`);
      throw error;
    }
  }

  /**
   * Mark news as editor's pick (admin)
   */
  async markAsEditorPick(id: number, isEditorPick: boolean) {
    try {
      const updated = await this.prisma.news.update({
        where: { id },
        data: { isEditorPick },
      });

      this.logger.log(`News editor pick status updated: ${id}`);
      return updated;
    } catch (error) {
      this.logger.error(`Error updating news editor pick: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get featured news (editor's picks)
   */
  async getFeaturedNews(limit: number = 10) {
    try {
      return await this.prisma.news.findMany({
        where: {
          isEditorPick: true,
        },
        orderBy: {
          publishedAt: 'desc',
        },
        take: limit,
      });
    } catch (error) {
      this.logger.error(`Error fetching featured news: ${error.message}`);
      throw error;
    }
  }

  /**
   * Delete a news article (admin)
   */
  async deleteNews(id: number) {
    try {
      const news = await this.prisma.news.findUnique({
        where: { id },
      });

      if (!news) {
        throw new NotFoundException('News article not found');
      }

      await this.prisma.news.delete({
        where: { id },
      });

      this.logger.log(`News article deleted: ${id}`);
      return { message: 'News article deleted successfully' };
    } catch (error) {
      this.logger.error(`Error deleting news: ${error.message}`);
      throw error;
    }
  }

  // ==================== EVENTS ====================

  /**
   * Get upcoming events
   */
  async getEvents(importance?: string, limit: number = 50) {
    try {
      const where: any = {
        eventDate: {
          gte: new Date(),
        },
      };

      if (importance) {
        where.importance = importance;
      }

      return await this.prisma.event.findMany({
        where,
        orderBy: {
          eventDate: 'asc',
        },
        take: limit,
      });
    } catch (error) {
      this.logger.error(`Error fetching events: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get high importance events
   */
  async getImportantEvents(limit: number = 20) {
    try {
      return await this.prisma.event.findMany({
        where: {
          importance: {
            in: ['HIGH', 'CRITICAL'],
          },
          eventDate: {
            gte: new Date(),
          },
        },
        orderBy: {
          eventDate: 'asc',
        },
        take: limit,
      });
    } catch (error) {
      this.logger.error(`Error fetching important events: ${error.message}`);
      throw error;
    }
  }

  /**
   * Create a new event (admin)
   */
  async createEvent(createEventDto: CreateEventDto) {
    try {
      const event = await this.prisma.event.create({
        data: {
          title: createEventDto.title,
          description: createEventDto.description,
          eventDate: createEventDto.eventDate,
          importance: createEventDto.importance,
          category: createEventDto.category,
          relatedSymbol: createEventDto.relatedSymbol,
          sourceUrl: createEventDto.sourceUrl,
          tags: createEventDto.tags,
        },
      });

      this.logger.log(`Event created: ${event.id}`);
      return event;
    } catch (error) {
      this.logger.error(`Error creating event: ${error.message}`);
      throw error;
    }
  }

  /**
   * Update an event (admin)
   */
  async updateEvent(id: number, updateEventDto: UpdateEventDto) {
    try {
      const event = await this.prisma.event.findUnique({
        where: { id },
      });

      if (!event) {
        throw new NotFoundException('Event not found');
      }

      const updated = await this.prisma.event.update({
        where: { id },
        data: updateEventDto as any,
      });

      this.logger.log(`Event updated: ${id}`);
      return updated;
    } catch (error) {
      this.logger.error(`Error updating event: ${error.message}`);
      throw error;
    }
  }

  /**
   * Delete an event (admin)
   */
  async deleteEvent(id: number) {
    try {
      const event = await this.prisma.event.findUnique({
        where: { id },
      });

      if (!event) {
        throw new NotFoundException('Event not found');
      }

      await this.prisma.event.delete({
        where: { id },
      });

      this.logger.log(`Event deleted: ${id}`);
      return { message: 'Event deleted successfully' };
    } catch (error) {
      this.logger.error(`Error deleting event: ${error.message}`);
      throw error;
    }
  }

  // ==================== NEWS SOURCES ====================

  /**
   * Get all news sources (admin)
   */
  async getNewsSources() {
    try {
      return await this.prisma.newsSource.findMany({
        orderBy: {
          name: 'asc',
        },
      });
    } catch (error) {
      this.logger.error(`Error fetching news sources: ${error.message}`);
      throw error;
    }
  }

  /**
   * Create a news source (admin)
   */
  async createNewsSource(createNewsSourceDto: CreateNewsSourceDto) {
    try {
      const source = await this.prisma.newsSource.create({
        data: {
          name: createNewsSourceDto.name,
          rssFeedUrl: createNewsSourceDto.rssFeedUrl,
          apiEndpoint: createNewsSourceDto.apiEndpoint,
          apiKey: createNewsSourceDto.apiKey,
          isEnabled: createNewsSourceDto.isEnabled,
          fetchInterval: createNewsSourceDto.fetchInterval,
        },
      });

      this.logger.log(`News source created: ${source.id}`);
      return source;
    } catch (error) {
      this.logger.error(`Error creating news source: ${error.message}`);
      throw error;
    }
  }

  /**
   * Fetch news from configured sources
   */
  async fetchNewsFromSources() {
    try {
      const sources = await this.prisma.newsSource.findMany({
        where: {
          isEnabled: true,
        },
      });

      this.logger.log(`Fetching news from ${sources.length} sources`);

      // Mock implementation - in production, this would:
      // 1. Fetch from RSS feeds
      // 2. Call news APIs
      // 3. Parse and store articles
      // 4. Deduplicate content

      for (const source of sources) {
        this.logger.log(`Fetching from source: ${source.name}`);
        // Implementation would go here
      }

      return { message: `Fetched news from ${sources.length} sources` };
    } catch (error) {
      this.logger.error(`Error fetching news from sources: ${error.message}`);
      throw error;
    }
  }
}
