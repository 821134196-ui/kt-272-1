import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { GiftboxTemplateService } from './giftbox-template.service';
import { GiftboxTemplate } from '../entities/giftbox-template.entity';
import { GiftboxItem } from '../entities/giftbox-item.entity';
import { CombinationRule, RuleType } from '../entities/combination-rule.entity';
import {
  CombinationValidationResult,
  RuleValidationResult,
  SelectedItem,
  CustomizationOptions,
  PriceBreakdown,
} from '../interfaces/price-calculation.interface';
import { ValidateCombinationDto } from '../dto/validate-combination.dto';

@Injectable()
export class CombinationValidatorService {
  constructor(private readonly templateService: GiftboxTemplateService) {}

  async validateCombination(
    validateCombinationDto: ValidateCombinationDto,
  ): Promise<CombinationValidationResult> {
    const { templateId, selectedItems, customizationOptions = {}, budgetLimit } = validateCombinationDto;

    const template = await this.templateService.findOneWithDetails(templateId);
    const itemsMap = await this.templateService.getItemsMap(templateId);
    const rules = await this.templateService.getTemplateRules(templateId);

    const selectedItemIds = selectedItems.map((s) => s.itemId);
    const selectedSet = new Set(selectedItemIds);

    const errors: string[] = [];
    const warnings: string[] = [];
    const ruleResults: RuleValidationResult[] = [];

    this.validateSelectedItemsExist(selectedItems, itemsMap, errors);
    this.validateStock(selectedItems, itemsMap, errors);
    this.validateDuplicateItems(selectedItems, warnings);

    for (const rule of rules) {
      const ruleResult = this.validateRule(rule, selectedSet, selectedItems);
      ruleResults.push(ruleResult);

      if (!ruleResult.isValid) {
        errors.push(ruleResult.message || `规则"${rule.name}"校验失败`);
      }
    }

    this.validatePriceRange(template, selectedItems, customizationOptions, itemsMap, warnings);

    const customizationOpts: CustomizationOptions = {
      includeLogo: customizationOptions.includeLogo || false,
      includeCard: customizationOptions.includeCard || false,
      cardMessage: customizationOptions.cardMessage,
    };

    const priceBreakdown = this.templateService.calculatePrice(
      template,
      selectedItems,
      customizationOpts,
      itemsMap,
    );

    const effectiveBudgetLimit = budgetLimit ?? template.budgetLimit;
    const budgetExceeded = effectiveBudgetLimit ? priceBreakdown.total > effectiveBudgetLimit : false;

    if (budgetExceeded) {
      errors.push(
        `超出预算限制：当前总价 ${priceBreakdown.total} 元，预算上限 ${effectiveBudgetLimit} 元`,
      );
    }

    this.validateCustomizationOptions(template, customizationOpts, errors);

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      priceBreakdown,
      budgetExceeded,
      budgetLimit: effectiveBudgetLimit,
    };
  }

  private validateSelectedItemsExist(
    selectedItems: SelectedItem[],
    itemsMap: Map<string, GiftboxItem>,
    errors: string[],
  ): void {
    for (const selected of selectedItems) {
      if (!itemsMap.has(selected.itemId)) {
        errors.push(`内容物 ${selected.itemId} 不存在或已下架`);
      }
    }
  }

  private validateStock(
    selectedItems: SelectedItem[],
    itemsMap: Map<string, GiftboxItem>,
    errors: string[],
  ): void {
    for (const selected of selectedItems) {
      const item = itemsMap.get(selected.itemId);
      if (item && selected.quantity > item.stock) {
        errors.push(`内容物"${item.name}"库存不足，当前库存：${item.stock}，请求数量：${selected.quantity}`);
      }
    }
  }

  private validateDuplicateItems(
    selectedItems: SelectedItem[],
    warnings: string[],
  ): void {
    const idCount = new Map<string, number>();
    for (const selected of selectedItems) {
      idCount.set(selected.itemId, (idCount.get(selected.itemId) || 0) + 1);
    }
    for (const [itemId, count] of idCount) {
      if (count > 1) {
        warnings.push(`内容物 ${itemId} 被重复选择了 ${count} 次，建议使用 quantity 字段`);
      }
    }
  }

  private validateRule(
    rule: CombinationRule,
    selectedSet: Set<string>,
    selectedItems: SelectedItem[],
  ): RuleValidationResult {
    const selectedInRule = rule.itemIds.filter((id) => selectedSet.has(id));
    const selectedCount = selectedInRule.reduce((sum, id) => {
      const item = selectedItems.find((s) => s.itemId === id);
      return sum + (item?.quantity || 0);
    }, 0);

    const baseResult: RuleValidationResult = {
      ruleId: rule.id,
      ruleName: rule.name,
      ruleType: rule.ruleType,
      isValid: true,
      selectedCount,
    };

    switch (rule.ruleType) {
      case RuleType.REQUIRED:
        return this.validateRequiredRule(rule, selectedCount, baseResult);
      case RuleType.OPTIONAL:
        return this.validateOptionalRule(rule, selectedCount, baseResult);
      case RuleType.MUTUALLY_EXCLUSIVE:
        return this.validateMutuallyExclusiveRule(rule, selectedInRule, baseResult);
      case RuleType.EXTRA:
        return this.validateExtraRule(rule, selectedInRule, baseResult);
      default:
        return baseResult;
    }
  }

  private validateRequiredRule(
    rule: CombinationRule,
    selectedCount: number,
    baseResult: RuleValidationResult,
  ): RuleValidationResult {
    const minRequired = rule.minSelect ?? 1;
    const isValid = selectedCount >= minRequired;

    return {
      ...baseResult,
      minRequired,
      isValid,
      message: isValid
        ? undefined
        : `必选组"${rule.name}"至少需要选择 ${minRequired} 个，当前选择了 ${selectedCount} 个`,
    };
  }

  private validateOptionalRule(
    rule: CombinationRule,
    selectedCount: number,
    baseResult: RuleValidationResult,
  ): RuleValidationResult {
    const maxAllowed = rule.maxSelect ?? rule.itemIds.length;
    const isValid = selectedCount <= maxAllowed;

    return {
      ...baseResult,
      maxAllowed,
      isValid,
      message: isValid
        ? undefined
        : `可选组"${rule.name}"最多只能选择 ${maxAllowed} 个，当前选择了 ${selectedCount} 个`,
    };
  }

  private validateMutuallyExclusiveRule(
    rule: CombinationRule,
    selectedInRule: string[],
    baseResult: RuleValidationResult,
  ): RuleValidationResult {
    const isValid = selectedInRule.length <= 1;

    return {
      ...baseResult,
      maxAllowed: 1,
      isValid,
      message: isValid
        ? undefined
        : `互斥组"${rule.name}"中的内容物不能同时选择，当前选择了 ${selectedInRule.length} 个`,
    };
  }

  private validateExtraRule(
    rule: CombinationRule,
    selectedInRule: string[],
    baseResult: RuleValidationResult,
  ): RuleValidationResult {
    return {
      ...baseResult,
      isValid: true,
      message: selectedInRule.length > 0
        ? `已选择 ${selectedInRule.length} 个加价项，将额外计算费用`
        : undefined,
    };
  }

  private validatePriceRange(
    template: GiftboxTemplate,
    selectedItems: SelectedItem[],
    customizationOptions: CustomizationOptions,
    itemsMap: Map<string, GiftboxItem>,
    warnings: string[],
  ): void {
    const priceBreakdown = this.templateService.calculatePrice(
      template,
      selectedItems,
      customizationOptions,
      itemsMap,
    );

    if (template.minPrice && priceBreakdown.total < template.minPrice) {
      warnings.push(
        `当前组合价格 ${priceBreakdown.total} 元低于建议最低价 ${template.minPrice} 元`,
      );
    }

    if (template.maxPrice && priceBreakdown.total > template.maxPrice) {
      warnings.push(
        `当前组合价格 ${priceBreakdown.total} 元高于建议最高价 ${template.maxPrice} 元`,
      );
    }
  }

  private validateCustomizationOptions(
    template: GiftboxTemplate,
    customizationOptions: CustomizationOptions,
    errors: string[],
  ): void {
    if (customizationOptions.includeLogo && !template.supportLogoCustomization) {
      errors.push('该模板不支持企业LOGO定制');
    }

    if (customizationOptions.includeCard && !template.supportCardCustomization) {
      errors.push('该模板不支持贺卡定制');
    }

    if (customizationOptions.cardMessage && customizationOptions.cardMessage.length > 500) {
      errors.push('贺卡留言内容不能超过500字符');
    }
  }

  async calculatePricePreview(
    templateId: string,
    selectedItems: SelectedItem[],
    customizationOptions?: CustomizationOptions,
  ): Promise<PriceBreakdown> {
    const template = await this.templateService.findOne(templateId);
    const itemsMap = await this.templateService.getItemsMap(templateId);

    const opts: CustomizationOptions = customizationOptions || {
      includeLogo: false,
      includeCard: false,
    };

    return this.templateService.calculatePrice(template, selectedItems, opts, itemsMap);
  }

  async getRuleValidationDetails(
    validateCombinationDto: ValidateCombinationDto,
  ): Promise<{ ruleResults: RuleValidationResult[]; isValid: boolean }> {
    const { templateId, selectedItems } = validateCombinationDto;

    const rules = await this.templateService.getTemplateRules(templateId);
    const selectedSet = new Set(selectedItems.map((s) => s.itemId));

    const ruleResults: RuleValidationResult[] = [];
    let isValid = true;

    for (const rule of rules) {
      const result = this.validateRule(rule, selectedSet, selectedItems);
      ruleResults.push(result);
      if (!result.isValid) {
        isValid = false;
      }
    }

    return { ruleResults, isValid };
  }
}
