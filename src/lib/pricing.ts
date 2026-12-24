import { PriceType } from "@prisma/client";

export interface PricingProductInput {
  retailPrice: number;
  wholesaleActive: boolean;
  wholesalePrice: number | null;
  wholesaleMinQty: number | null;
}

export interface CalculatedPrice {
  unitPrice: number;
  priceType: PriceType;
  subtotal: number;
  isWholesaleEligible: boolean;
  savingsPerUnit: number;
  totalSavings: number;
}

export function calculateItemPricing(
  product: PricingProductInput,
  quantity: number
): CalculatedPrice {
  const safeQty = Math.max(1, Math.floor(quantity));
  const wholesaleConfigured =
    product.wholesaleActive &&
    product.wholesalePrice !== null &&
    product.wholesalePrice > 0 &&
    product.wholesaleMinQty !== null &&
    product.wholesaleMinQty > 0;

  const isWholesaleEligible =
    wholesaleConfigured && safeQty >= (product.wholesaleMinQty as number);

  const unitPrice = isWholesaleEligible
    ? (product.wholesalePrice as number)
    : product.retailPrice;

  const priceType: PriceType = isWholesaleEligible ? "WHOLESALE" : "RETAIL";
  const savingsPerUnit = Math.max(0, product.retailPrice - unitPrice);

  return {
    unitPrice,
    priceType,
    subtotal: unitPrice * safeQty,
    isWholesaleEligible,
    savingsPerUnit,
    totalSavings: savingsPerUnit * safeQty,
  };
}
