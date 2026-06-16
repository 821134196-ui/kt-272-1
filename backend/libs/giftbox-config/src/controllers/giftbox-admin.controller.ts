import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { GiftboxTemplateService } from '../services/giftbox-template.service';
import { GiftboxTemplate, TemplateStatus } from '../entities/giftbox-template.entity';
import { GiftboxItem } from '../entities/giftbox-item.entity';
import { CombinationRule } from '../entities/combination-rule.entity';
import { CreateTemplateDto, UpdateTemplateDto } from '../dto/create-template.dto';
import { CreateItemDto, UpdateItemDto } from '../dto/create-item.dto';
import { CreateRuleDto, UpdateRuleDto } from '../dto/create-rule.dto';
import { ValidateCombinationDto } from '../dto/validate-combination.dto';
import { CombinationValidatorService } from '../services/combination-validator.service';
import { CombinationValidationResult } from '../interfaces/price-calculation.interface';

@ApiTags('Admin - 礼盒配置管理')
@ApiBearerAuth()
@Controller('admin/giftbox-config')
export class GiftboxAdminController {
  constructor(
    private readonly templateService: GiftboxTemplateService,
    private readonly validatorService: CombinationValidatorService,
  ) {}

  @Post('templates')
  @ApiOperation({ summary: '创建礼盒模板' })
  @ApiResponse({ status: 201, description: '模板创建成功', type: GiftboxTemplate })
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createTemplateDto: CreateTemplateDto): Promise<GiftboxTemplate> {
    return this.templateService.create(createTemplateDto);
  }

  @Get('templates')
  @ApiOperation({ summary: '获取模板列表' })
  @ApiQuery({ name: 'page', required: false, description: '页码', type: Number })
  @ApiQuery({ name: 'limit', required: false, description: '每页数量', type: Number })
  @ApiQuery({ name: 'status', required: false, description: '模板状态', enum: TemplateStatus })
  @ApiResponse({ status: 200, description: '获取成功' })
  async findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: TemplateStatus,
  ): Promise<{ data: GiftboxTemplate[]; total: number }> {
    return this.templateService.findAll(page, limit, status);
  }

  @Get('templates/:id')
  @ApiOperation({ summary: '获取模板详情' })
  @ApiParam({ name: 'id', description: '模板ID' })
  @ApiResponse({ status: 200, description: '获取成功', type: GiftboxTemplate })
  @ApiResponse({ status: 404, description: '模板不存在' })
  async findOne(@Param('id') id: string): Promise<GiftboxTemplate> {
    return this.templateService.findOneWithDetails(id);
  }

  @Patch('templates/:id')
  @ApiOperation({ summary: '更新模板' })
  @ApiParam({ name: 'id', description: '模板ID' })
  @ApiResponse({ status: 200, description: '更新成功', type: GiftboxTemplate })
  async update(
    @Param('id') id: string,
    @Body() updateTemplateDto: UpdateTemplateDto,
  ): Promise<GiftboxTemplate> {
    return this.templateService.update(id, updateTemplateDto);
  }

  @Delete('templates/:id')
  @ApiOperation({ summary: '删除模板' })
  @ApiParam({ name: 'id', description: '模板ID' })
  @ApiResponse({ status: 204, description: '删除成功' })
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string): Promise<void> {
    return this.templateService.remove(id);
  }

  @Post('templates/:id/publish')
  @ApiOperation({ summary: '发布模板' })
  @ApiParam({ name: 'id', description: '模板ID' })
  @ApiResponse({ status: 200, description: '发布成功', type: GiftboxTemplate })
  async publish(@Param('id') id: string): Promise<GiftboxTemplate> {
    return this.templateService.publish(id);
  }

  @Post('templates/:id/archive')
  @ApiOperation({ summary: '归档模板' })
  @ApiParam({ name: 'id', description: '模板ID' })
  @ApiResponse({ status: 200, description: '归档成功', type: GiftboxTemplate })
  async archive(@Param('id') id: string): Promise<GiftboxTemplate> {
    return this.templateService.archive(id);
  }

  @Post('templates/:templateId/items')
  @ApiOperation({ summary: '添加内容物到模板' })
  @ApiParam({ name: 'templateId', description: '模板ID' })
  @ApiResponse({ status: 201, description: '添加成功', type: GiftboxItem })
  @HttpCode(HttpStatus.CREATED)
  async addItem(
    @Param('templateId') templateId: string,
    @Body() createItemDto: CreateItemDto,
  ): Promise<GiftboxItem> {
    return this.templateService.addItem(templateId, createItemDto);
  }

  @Get('templates/:templateId/items')
  @ApiOperation({ summary: '获取模板内容物列表' })
  @ApiParam({ name: 'templateId', description: '模板ID' })
  @ApiResponse({ status: 200, description: '获取成功', type: [GiftboxItem] })
  async getItems(@Param('templateId') templateId: string): Promise<GiftboxItem[]> {
    return this.templateService.getTemplateItems(templateId);
  }

  @Patch('items/:itemId')
  @ApiOperation({ summary: '更新内容物' })
  @ApiParam({ name: 'itemId', description: '内容物ID' })
  @ApiResponse({ status: 200, description: '更新成功', type: GiftboxItem })
  async updateItem(
    @Param('itemId') itemId: string,
    @Body() updateItemDto: UpdateItemDto,
  ): Promise<GiftboxItem> {
    return this.templateService.updateItem(itemId, updateItemDto);
  }

  @Delete('items/:itemId')
  @ApiOperation({ summary: '删除内容物' })
  @ApiParam({ name: 'itemId', description: '内容物ID' })
  @ApiResponse({ status: 204, description: '删除成功' })
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeItem(@Param('itemId') itemId: string): Promise<void> {
    return this.templateService.removeItem(itemId);
  }

  @Post('templates/:templateId/rules')
  @ApiOperation({ summary: '添加搭配规则' })
  @ApiParam({ name: 'templateId', description: '模板ID' })
  @ApiResponse({ status: 201, description: '添加成功', type: CombinationRule })
  @HttpCode(HttpStatus.CREATED)
  async addRule(
    @Param('templateId') templateId: string,
    @Body() createRuleDto: CreateRuleDto,
  ): Promise<CombinationRule> {
    return this.templateService.addRule(templateId, createRuleDto);
  }

  @Get('templates/:templateId/rules')
  @ApiOperation({ summary: '获取模板搭配规则列表' })
  @ApiParam({ name: 'templateId', description: '模板ID' })
  @ApiResponse({ status: 200, description: '获取成功', type: [CombinationRule] })
  async getRules(@Param('templateId') templateId: string): Promise<CombinationRule[]> {
    return this.templateService.getTemplateRules(templateId);
  }

  @Patch('rules/:ruleId')
  @ApiOperation({ summary: '更新搭配规则' })
  @ApiParam({ name: 'ruleId', description: '规则ID' })
  @ApiResponse({ status: 200, description: '更新成功', type: CombinationRule })
  async updateRule(
    @Param('ruleId') ruleId: string,
    @Body() updateRuleDto: UpdateRuleDto,
  ): Promise<CombinationRule> {
    return this.templateService.updateRule(ruleId, updateRuleDto);
  }

  @Delete('rules/:ruleId')
  @ApiOperation({ summary: '删除搭配规则' })
  @ApiParam({ name: 'ruleId', description: '规则ID' })
  @ApiResponse({ status: 204, description: '删除成功' })
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeRule(@Param('ruleId') ruleId: string): Promise<void> {
    return this.templateService.removeRule(ruleId);
  }

  @Post('validate')
  @ApiOperation({ summary: '校验组合配置' })
  @ApiResponse({ status: 200, description: '校验成功' })
  async validateCombination(
    @Body() validateCombinationDto: ValidateCombinationDto,
  ): Promise<CombinationValidationResult> {
    return this.validatorService.validateCombination(validateCombinationDto);
  }
}
