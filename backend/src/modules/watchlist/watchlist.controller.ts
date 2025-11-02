import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { WatchlistService } from './watchlist.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('watchlist')
@Controller('watchlist')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class WatchlistController {
  constructor(private watchlistService: WatchlistService) {}

  @Get()
  @ApiOperation({ summary: 'Get user watchlists' })
  async getUserWatchlists(@Request() req) {
    return this.watchlistService.findByUser(req.user.id);
  }

  @Post()
  @ApiOperation({ summary: 'Create watchlist' })
  async createWatchlist(@Request() req, @Body() data: { name: string; symbols: string[] }) {
    return this.watchlistService.create(req.user.id, data.name, data.symbols);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get watchlist by ID' })
  async getWatchlistById(@Param('id') id: string) {
    return this.watchlistService.findById(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update watchlist' })
  async updateWatchlist(@Param('id') id: string, @Body() data: any) {
    return this.watchlistService.update(id, data);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete watchlist' })
  async deleteWatchlist(@Param('id') id: string) {
    return this.watchlistService.delete(id);
  }

  @Post(':id/symbols')
  @ApiOperation({ summary: 'Add symbol to watchlist' })
  async addSymbol(@Param('id') id: string, @Body('symbol') symbol: string) {
    return this.watchlistService.addSymbol(id, symbol);
  }

  @Delete(':id/symbols/:symbol')
  @ApiOperation({ summary: 'Remove symbol from watchlist' })
  async removeSymbol(@Param('id') id: string, @Param('symbol') symbol: string) {
    return this.watchlistService.removeSymbol(id, symbol);
  }
}
