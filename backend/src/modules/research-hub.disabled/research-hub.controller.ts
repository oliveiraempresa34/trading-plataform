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
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ResearchHubService } from './research-hub.service';
import { CreateCoinPickDto } from './dto/create-coin-pick.dto';
import { CreateMarketReportDto } from './dto/create-market-report.dto';
import { CreateFeaturedProjectDto } from './dto/create-featured-project.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Research Hub')
@Controller('research')
export class ResearchHubController {
  constructor(private readonly researchHubService: ResearchHubService) {}

  // ==================== COIN PICKS ====================

  @Get('coin-picks')
  @ApiOperation({ summary: 'Get published coin picks' })
  @ApiQuery({ name: 'limit', required: false, example: 20 })
  async getCoinPicks(@Query('limit') limit?: string) {
    const limitNum = limit ? parseInt(limit, 10) : 20;
    return this.researchHubService.getCoinPicks(limitNum);
  }

  @Post('coin-picks')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a coin pick (admin only)' })
  async createCoinPick(@Body() createCoinPickDto: CreateCoinPickDto) {
    return this.researchHubService.createCoinPick(createCoinPickDto);
  }

  @Put('coin-picks/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a coin pick (admin only)' })
  async updateCoinPick(@Param('id') id: string, @Body() updateData: Partial<CreateCoinPickDto>) {
    return this.researchHubService.updateCoinPick(parseInt(id, 10), updateData);
  }

  @Delete('coin-picks/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a coin pick (admin only)' })
  async deleteCoinPick(@Param('id') id: string) {
    return this.researchHubService.deleteCoinPick(parseInt(id, 10));
  }

  // ==================== WHALE TRACKER ====================

  @Get('whale-tracker')
  @ApiOperation({ summary: 'Get whale transactions' })
  @ApiQuery({ name: 'limit', required: false, example: 50 })
  @ApiQuery({ name: 'highlighted', required: false, example: false })
  async getWhaleTransactions(
    @Query('limit') limit?: string,
    @Query('highlighted') highlighted?: string,
  ) {
    const limitNum = limit ? parseInt(limit, 10) : 50;
    const highlightedBool = highlighted === 'true';
    return this.researchHubService.getWhaleTransactions(limitNum, highlightedBool);
  }

  @Put('whale-tracker/:id/highlight')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Highlight a whale transaction (admin only)' })
  async highlightTransaction(@Param('id') id: string, @Body() body: { isHighlighted: boolean }) {
    return this.researchHubService.highlightTransaction(parseInt(id, 10), body.isHighlighted);
  }

  // ==================== MARKET REPORTS ====================

  @Get('market-reports')
  @ApiOperation({ summary: 'Get published market reports' })
  @ApiQuery({ name: 'category', required: false })
  @ApiQuery({ name: 'limit', required: false, example: 20 })
  async getMarketReports(@Query('category') category?: string, @Query('limit') limit?: string) {
    const limitNum = limit ? parseInt(limit, 10) : 20;
    return this.researchHubService.getMarketReports(category, limitNum);
  }

  @Post('market-reports')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a market report (admin only)' })
  async createMarketReport(@Body() createMarketReportDto: CreateMarketReportDto) {
    return this.researchHubService.createMarketReport(createMarketReportDto);
  }

  @Put('market-reports/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a market report (admin only)' })
  async updateMarketReport(
    @Param('id') id: string,
    @Body() updateData: Partial<CreateMarketReportDto>,
  ) {
    return this.researchHubService.updateMarketReport(parseInt(id, 10), updateData);
  }

  // ==================== VALUATION COMPARISONS ====================

  @Get('valuations')
  @ApiOperation({ summary: 'Get valuation comparisons' })
  @ApiQuery({ name: 'category', required: false })
  async getValuationComparisons(@Query('category') category?: string) {
    return this.researchHubService.getValuationComparisons(category);
  }

  @Post('valuations')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a valuation comparison (admin only)' })
  async createComparison(@Body() data: any) {
    return this.researchHubService.createComparison(data);
  }

  // ==================== FEATURED PROJECTS ====================

  @Get('featured-projects')
  @ApiOperation({ summary: 'Get featured projects' })
  @ApiQuery({ name: 'limit', required: false, example: 10 })
  async getFeaturedProjects(@Query('limit') limit?: string) {
    const limitNum = limit ? parseInt(limit, 10) : 10;
    return this.researchHubService.getFeaturedProjects(limitNum);
  }

  @Post('featured-projects')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a featured project (admin only)' })
  async createFeaturedProject(@Body() createFeaturedProjectDto: CreateFeaturedProjectDto) {
    return this.researchHubService.createFeaturedProject(createFeaturedProjectDto);
  }
}
