import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  HttpStatus,
  HttpCode,
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from '@nestjs/common';
import { GiftboxTemplateService } from '../services/giftbox-template.service';
import { CombinationValidatorService } from '../services/combination-validator.service';
import { GiftboxTemplate, TemplateStatus } from '../entities/giftbox-template.entity';
import { GiftboxItem } from '../entities/giftbox-item.entity';
import { CombinationRule } from '../entities/combination-rule.entity';
import { ValidateCombinationDto, SelectedItemDto, CustomizationOptionsDto } from '../dto/validate-combination.dto';
import {
  CombinationValidationResult,
  PriceBreakdown,
  RuleValidationResult,
} from '../interfaces/price-calculation.interface';
import { ItemCategory } from '../entities/giftbox-item.entity';

@ApiTags('Public - 礼盒公开查询')
@Controller('public/giftbox-config')
export class GiftboxPublicController {
  constructor(
    private readonly templateService: GiftboxTemplateService,
    private readonly validatorService: CombinationValidatorService,
  ) {}

  @Get('templates')
  @ApiOperation({ summary: '获取已发布的模板列表' })
  @ApiQuery({ name: 'page', required: false, description: '页码', type: Number })
  @ApiQuery({ name: 'limit', required: false, description: '每页数量', type: Number })
  @ApiQuery({ name: 'festival', required: false, description: '适用节日', type: String })
  @ApiResponse({ status: 200, description: '获取成功' })
  async findPublishedTemplates(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('festival') festival?: string,
  ): Promise<{ data: GiftboxTemplate[]; total: number }> {
    const result = await this.templateService.findAll(page, limit, TemplateStatus.PUBLISHED);
    
    if (festival) {
      const filteredData = result.data.filter(
        (t) => t.applicableFestival && t.applicableFestival.includes(festival),
      );
      return {
        data: filteredData,
        total: filteredData.length,
      };
    }
    
    return result;
  }

  @Get('templates/:id')
  @ApiOperation({ summary: '获取模板详情（公开）' })
  @ApiParam({ name: 'id', description: '模板ID' })
  @ApiResponse({ status: 200, description: '获取成功', type: GiftboxTemplate })
  @ApiResponse({ status: 404, description: '模板不存在或未发布' })
  async findOnePublished(@Param('id') id: string): Promise<GiftboxTemplate> {
    const template = await this.templateService.findOneWithDetails(id);
    
    if (template.status !== TemplateStatus.PUBLISHED || !template.isActive) {
      throw new Error('模板不存在或未发布');
    }
    
    const now = new Date();
    if (template.validFrom && now < template.validFrom) {
      throw new Error('该模板尚未生效');
    }
    if (template.validTo && now > template.validTo) {
      throw new Error('该模板已过期');
    }
    
    return template;
  }

  @Get('templates/:id/items')
  @ApiOperation({ summary: '获取模板内容物列表（公开）' })
  @ApiParam({ name: 'id', description: '模板ID' })
  @ApiQuery({ name: 'category', required: false, description: '内容物分类', enum: ItemCategory })
  @ApiResponse({ status: 200, description: '获取成功', type: [GiftboxItem] })
  async getTemplateItems(
    @Param('id') id: string,
    @Query('category') category?: ItemCategory,
  ): Promise<GiftboxItem[]> {
    const template = await this.templateService.findOne(id);
    
    if (template.status !== TemplateStatus.PUBLISHED || !template.isActive) {
      throw new Error('模板不存在或未发布');
    }
    
    const items = await this.templateService.getTemplateItems(id);
    
    if (category) {
      return items.filter((item) => item.category === category);
    }
    
    return items;
  }

  @Get('templates/:id/rules')
  @ApiOperation({ summary: '获取模板搭配规则列表（公开）' })
  @ApiParam({ name: 'id', description: '模板ID' })
  @ApiResponse({ status: 200, description: '获取成功', type: [CombinationRule] })
  async getTemplateRules(@Param('id') id: string): Promise<CombinationRule[]> {
    const template = await this.templateService.findOne(id);
    
    if (template.status !== TemplateStatus.PUBLISHED || !template.isActive) {
      throw new Error('模板不存在或未发布');
    }
    
    return this.templateService.getTemplateRules(id);
  }

  @Get('item-categories')
  @ApiOperation({ summary: '获取内容物分类列表' })
  @ApiResponse({ status: 200, description: '获取成功' })
  async getItemCategories(): Promise<{ code: ItemCategory; name: string }[]> {
    return [
      { code: ItemCategory.FOOD, name: '食品' },
      { code: ItemCategory.DAILY_NECESSITIES, name: '日用品' },
      { code: ItemCategory.DIGITAL, name: '数码' },
      { code: ItemCategory.STATIONERY, name: '文具' },
      { code: ItemCategory.OTHER, name: '其他' },
    ];
  }

  @Post('calculate-price')
  @ApiOperation({ summary: '计算价格预览' })
  @ApiResponse({ status: 200, description: '计算成功' })
  @HttpCode(HttpStatus.OK)
  async calculatePrice(
    @Body() body: {
      templateId: string;
      selectedItems: SelectedItemDto[];
      customizationOptions?: CustomizationOptionsDto;
    },
  ): Promise<PriceBreakdown> {
    const { templateId, selectedItems, customizationOptions } = body;
    
    const template = await this.templateService.findOne(templateId);
    if (template.status !== TemplateStatus.PUBLISHED || !template.isActive) {
      throw new Error('模板不存在或未发布');
    }
    
    return this.validatorService.calculatePricePreview(
      templateId,
      selectedItems,
      customizationOptions,
    );
  }

  @Post('validate')
  @ApiOperation({ summary: '校验组合配置（公开）' })
  @ApiResponse({ status: 200, description: '校验成功' })
  @HttpCode(HttpStatus.OK)
  async validateCombination(
    @Body() validateCombinationDto: ValidateCombinationDto,
  ): Promise<CombinationValidationResult> {
    const template = await this.templateService.findOne(validateCombinationDto.templateId);
    
    if (template.status !== TemplateStatus.PUBLISHED || !template.isActive) {
      throw new Error('模板不存在或未发布');
    }
    
    return this.validatorService.validateCombination(validateCombinationDto);
  }

  @Post('validate/rules')
  @ApiOperation({ summary: '获取规则校验详情' })
  @ApiResponse({ status: 200, description: '获取成功' })
  @HttpCode(HttpStatus.OK)
  async getRuleValidationDetails(
    @Body() validateCombinationDto: ValidateCombinationDto,
  ): Promise<{ ruleResults: RuleValidationResult[]; isValid: boolean }> {
    const template = await this.templateService.findOne(validateCombinationDto.templateId);
    
    if (template.status !== TemplateStatus.PUBLISHED || !template.isActive) {
      throw new Error('模板不存在或未发布');
    }
    
    return this.validatorService.getRuleValidationDetails(validateCombinationDto);
  }

  @Get('available-festivals')
  @ApiOperation({ summary: '获取可用节日列表' })
  @ApiResponse({ status: 200, description: '获取成功' })
  async getAvailableFestivals(): Promise<string[]> {
    return [
      '春节',
      '元宵节',
      '清明节',
      '劳动节',
      '端午节',
      '中秋节',
      '国庆节',
      '元旦',
      '情人节',
      '妇女节',
      '母亲节',
      '父亲节',
      '儿童节',
      '教师节',
      '圣诞节',
      '企业周年庆',
      '员工生日',
      '入职纪念',
    ];
  }
}
