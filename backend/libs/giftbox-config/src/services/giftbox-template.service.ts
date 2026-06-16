import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { GiftboxTemplate, TemplateStatus } from '../entities/giftbox-template.entity';
import { GiftboxItem } from '../entities/giftbox-item.entity';
import { CombinationRule } from '../entities/combination-rule.entity';
import { CreateTemplateDto, UpdateTemplateDto } from '../dto/create-template.dto';
import { CreateItemDto, UpdateItemDto } from '../dto/create-item.dto';
import { CreateRuleDto, UpdateRuleDto } from '../dto/create-rule.dto';
import { PriceBreakdown, SelectedItem, CustomizationOptions } from '../interfaces/price-calculation.interface';

@Injectable()
export class GiftboxTemplateService {
  constructor(
    @InjectRepository(GiftboxTemplate)
    private readonly templateRepository: Repository<GiftboxTemplate>,
    @InjectRepository(GiftboxItem)
    private readonly itemRepository: Repository<GiftboxItem>,
    @InjectRepository(CombinationRule)
    private readonly ruleRepository: Repository<CombinationRule>,
  ) {}

  async create(createTemplateDto: CreateTemplateDto): Promise<GiftboxTemplate> {
    const { items, rules, validFrom, validTo, ...rest } = createTemplateDto;

    const template = this.templateRepository.create({
      ...rest,
      validFrom: validFrom ? new Date(validFrom) : undefined,
      validTo: validTo ? new Date(validTo) : undefined,
    });

    const savedTemplate = await this.templateRepository.save(template);

    if (items && items.length > 0) {
      const itemEntities = items.map((itemDto) =>
        this.itemRepository.create({
          ...itemDto,
          templateId: savedTemplate.id,
        }),
      );
      await this.itemRepository.save(itemEntities);
    }

    if (rules && rules.length > 0) {
      const ruleEntities = rules.map((ruleDto) =>
        this.ruleRepository.create({
          ...ruleDto,
          templateId: savedTemplate.id,
        }),
      );
      await this.ruleRepository.save(ruleEntities);
    }

    return this.findOneWithDetails(savedTemplate.id);
  }

  async findAll(page: number = 1, limit: number = 10, status?: TemplateStatus): Promise<{ data: GiftboxTemplate[]; total: number }> {
    const where = status ? { status, isActive: true } : { isActive: true };
    const [data, total] = await this.templateRepository.findAndCount({
      where,
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
    });
    return { data, total };
  }

  async findOne(id: string): Promise<GiftboxTemplate> {
    const template = await this.templateRepository.findOne({ where: { id } });
    if (!template) {
      throw new NotFoundException(`礼盒模板 ${id} 不存在`);
    }
    return template;
  }

  async findOneWithDetails(id: string): Promise<GiftboxTemplate> {
    const template = await this.templateRepository.findOne({
      where: { id },
      relations: ['items', 'rules'],
    });
    if (!template) {
      throw new NotFoundException(`礼盒模板 ${id} 不存在`);
    }
    if (template.items) {
      template.items.sort((a, b) => a.sortOrder - b.sortOrder);
    }
    if (template.rules) {
      template.rules.sort((a, b) => a.sortOrder - b.sortOrder);
    }
    return template;
  }

  async update(id: string, updateTemplateDto: UpdateTemplateDto): Promise<GiftboxTemplate> {
    const template = await this.findOne(id);
    const { validFrom, validTo, ...rest } = updateTemplateDto;

    const updateData: Partial<GiftboxTemplate> = { ...rest };
    if (validFrom) updateData.validFrom = new Date(validFrom);
    if (validTo) updateData.validTo = new Date(validTo);

    await this.templateRepository.update(id, updateData);
    return this.findOneWithDetails(id);
  }

  async remove(id: string): Promise<void> {
    const template = await this.findOne(id);
    await this.templateRepository.remove(template);
  }

  async publish(id: string): Promise<GiftboxTemplate> {
    const template = await this.findOneWithDetails(id);

    if (!template.items || template.items.length === 0) {
      throw new BadRequestException('模板至少需要一个内容物才能发布');
    }

    const hasRequiredRules = template.rules?.some((r) => r.ruleType === 'required');
    if (!hasRequiredRules) {
      throw new BadRequestException('模板至少需要一个必选规则才能发布');
    }

    template.status = TemplateStatus.PUBLISHED;
    return this.templateRepository.save(template);
  }

  async archive(id: string): Promise<GiftboxTemplate> {
    const template = await this.findOne(id);
    template.status = TemplateStatus.ARCHIVED;
    return this.templateRepository.save(template);
  }

  async addItem(templateId: string, createItemDto: CreateItemDto): Promise<GiftboxItem> {
    await this.findOne(templateId);
    const item = this.itemRepository.create({
      ...createItemDto,
      templateId,
    });
    return this.itemRepository.save(item);
  }

  async updateItem(itemId: string, updateItemDto: UpdateItemDto): Promise<GiftboxItem> {
    const item = await this.itemRepository.findOne({ where: { id: itemId } });
    if (!item) {
      throw new NotFoundException(`内容物 ${itemId} 不存在`);
    }
    await this.itemRepository.update(itemId, updateItemDto);
    return this.itemRepository.findOne({ where: { id: itemId } });
  }

  async removeItem(itemId: string): Promise<void> {
    const item = await this.itemRepository.findOne({ where: { id: itemId } });
    if (!item) {
      throw new NotFoundException(`内容物 ${itemId} 不存在`);
    }
    await this.itemRepository.remove(item);
  }

  async getTemplateItems(templateId: string): Promise<GiftboxItem[]> {
    await this.findOne(templateId);
    return this.itemRepository.find({
      where: { templateId, isActive: true },
      order: { sortOrder: 'ASC' },
    });
  }

  async addRule(templateId: string, createRuleDto: CreateRuleDto): Promise<CombinationRule> {
    await this.findOne(templateId);

    const items = await this.itemRepository.find({
      where: { id: In(createRuleDto.itemIds), templateId },
    });
    if (items.length !== createRuleDto.itemIds.length) {
      throw new BadRequestException('部分内容物不存在或不属于该模板');
    }

    const rule = this.ruleRepository.create({
      ...createRuleDto,
      templateId,
    });
    return this.ruleRepository.save(rule);
  }

  async updateRule(ruleId: string, updateRuleDto: UpdateRuleDto): Promise<CombinationRule> {
    const rule = await this.ruleRepository.findOne({ where: { id: ruleId } });
    if (!rule) {
      throw new NotFoundException(`规则 ${ruleId} 不存在`);
    }

    if (updateRuleDto.itemIds) {
      const items = await this.itemRepository.find({
        where: { id: In(updateRuleDto.itemIds), templateId: rule.templateId },
      });
      if (items.length !== updateRuleDto.itemIds.length) {
        throw new BadRequestException('部分内容物不存在或不属于该模板');
      }
    }

    await this.ruleRepository.update(ruleId, updateRuleDto);
    return this.ruleRepository.findOne({ where: { id: ruleId } });
  }

  async removeRule(ruleId: string): Promise<void> {
    const rule = await this.ruleRepository.findOne({ where: { id: ruleId } });
    if (!rule) {
      throw new NotFoundException(`规则 ${ruleId} 不存在`);
    }
    await this.ruleRepository.remove(rule);
  }

  async getTemplateRules(templateId: string): Promise<CombinationRule[]> {
    await this.findOne(templateId);
    return this.ruleRepository.find({
      where: { templateId, isActive: true },
      order: { sortOrder: 'ASC' },
    });
  }

  calculatePrice(
    template: GiftboxTemplate,
    selectedItems: SelectedItem[],
    customizationOptions: CustomizationOptions,
    itemsMap: Map<string, GiftboxItem>,
  ): PriceBreakdown {
    let itemsTotal = 0;
    let extraItemsTotal = 0;

    for (const selected of selectedItems) {
      const item = itemsMap.get(selected.itemId);
      if (!item) continue;

      const itemTotal = item.basePrice * selected.quantity;
      itemsTotal += itemTotal;

      if (item.isExtra && item.extraPrice) {
        extraItemsTotal += item.extraPrice * selected.quantity;
      }
    }

    const logoPrice = customizationOptions.includeLogo && template.supportLogoCustomization
      ? template.logoCustomizationPrice || 0
      : 0;

    const cardPrice = customizationOptions.includeCard && template.supportCardCustomization
      ? template.cardCustomizationPrice || 0
      : 0;

    const total = template.basePrice + itemsTotal + extraItemsTotal + logoPrice + cardPrice;

    return {
      basePrice: template.basePrice,
      itemsTotal,
      extraItemsTotal,
      logoCustomizationPrice: logoPrice,
      cardCustomizationPrice: cardPrice,
      total: Math.round(total * 100) / 100,
      currency: 'CNY',
    };
  }

  async getItemsMap(templateId: string): Promise<Map<string, GiftboxItem>> {
    const items = await this.getTemplateItems(templateId);
    const map = new Map<string, GiftboxItem>();
    for (const item of items) {
      map.set(item.id, item);
    }
    return map;
  }
}
