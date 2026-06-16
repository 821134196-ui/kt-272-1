export interface PriceBreakdown {
  basePrice: number;
  itemsTotal: number;
  extraItemsTotal: number;
  logoCustomizationPrice: number;
  cardCustomizationPrice: number;
  total: number;
  currency: string;
}

export interface SelectedItem {
  itemId: string;
  quantity: number;
}

export interface CustomizationOptions {
  includeLogo: boolean;
  includeCard: boolean;
  cardMessage?: string;
}

export interface CombinationValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  priceBreakdown: PriceBreakdown;
  budgetExceeded: boolean;
  budgetLimit?: number;
}

export interface RuleValidationResult {
  ruleId: string;
  ruleName: string;
  ruleType: string;
  isValid: boolean;
  message?: string;
  selectedCount: number;
  minRequired?: number;
  maxAllowed?: number;
}

export interface PriceCalculationParams {
  templateId: string;
  selectedItems: SelectedItem[];
  customizationOptions: CustomizationOptions;
  budgetLimit?: number;
}
