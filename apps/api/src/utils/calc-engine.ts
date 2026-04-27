export const discountTypes = ["none", "percentage", "fixed"] as const;
export type DiscountType = (typeof discountTypes)[number];

export type CalculationInputItem = {
  itemId?: string;
  name: string;
  description?: string;
  sku?: string;
  unitPriceMinor: number;
  quantity: number;
  discountType?: DiscountType;
  discountValue?: number;
  gstRateBps?: number;
};

export type CalculatedLineItem = Required<
  Pick<CalculationInputItem, "name" | "unitPriceMinor" | "quantity" | "discountType" | "discountValue" | "gstRateBps">
> & {
  itemId?: string;
  description?: string;
  sku?: string;
  subtotalMinor: number;
  discountMinor: number;
  taxableMinor: number;
  taxMinor: number;
  totalMinor: number;
};

export type InvoiceTotals = {
  subtotalMinor: number;
  discountMinor: number;
  taxableMinor: number;
  taxMinor: number;
  roundingAdjustmentMinor: number;
  totalMinor: number;
};

export type InvoiceCalculationResult = InvoiceTotals & {
  lineItems: CalculatedLineItem[];
};

type InternalLineCalculation = CalculatedLineItem & {
  unroundedSubtotalMinor: number;
  unroundedDiscountMinor: number;
  unroundedTaxableMinor: number;
  unroundedTaxMinor: number;
  unroundedTotalMinor: number;
};

const MAX_BASIS_POINTS = 10000;

const roundMinor = (value: number) => Math.round((value + Number.EPSILON) * 1000000) / 1000000;
const finalRoundMinor = (value: number) => Math.round(value + Number.EPSILON);

const assertInteger = (field: string, value: number) => {
  if (!Number.isInteger(value)) {
    throw new Error(`${field} must be an integer`);
  }
};

const assertNonNegativeInteger = (field: string, value: number) => {
  assertInteger(field, value);

  if (value < 0) {
    throw new Error(`${field} must be non-negative`);
  }
};

const assertBasisPoints = (field: string, value: number) => {
  assertNonNegativeInteger(field, value);

  if (value > MAX_BASIS_POINTS) {
    throw new Error(`${field} cannot exceed 10000 basis points`);
  }
};

const assertQuantity = (value: number) => {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error("quantity must be positive");
  }

  if (Number(value.toFixed(3)) !== value) {
    throw new Error("quantity supports up to 3 decimal places");
  }
};

const calculateDiscount = (subtotalMinor: number, discountType: DiscountType, discountValue: number) => {
  if (discountType === "none") {
    return 0;
  }

  if (discountType === "percentage") {
    return Math.min(subtotalMinor, (subtotalMinor * discountValue) / MAX_BASIS_POINTS);
  }

  return Math.min(subtotalMinor, discountValue);
};

const normalizeLineItem = (item: CalculationInputItem) => {
  const discountType = item.discountType ?? "none";
  const discountValue = item.discountValue ?? 0;
  const gstRateBps = item.gstRateBps ?? 0;

  if (!discountTypes.includes(discountType)) {
    throw new Error("discountType is invalid");
  }

  assertNonNegativeInteger("unitPriceMinor", item.unitPriceMinor);
  assertQuantity(item.quantity);
  assertNonNegativeInteger("discountValue", discountValue);
  assertBasisPoints("gstRateBps", gstRateBps);

  if (discountType === "percentage") {
    assertBasisPoints("discountValue", discountValue);
  }

  return {
    ...item,
    discountType,
    discountValue,
    gstRateBps
  };
};

const calculateLineItem = (item: CalculationInputItem): InternalLineCalculation => {
  const normalizedItem = normalizeLineItem(item);
  const unroundedSubtotalMinor = roundMinor(normalizedItem.unitPriceMinor * normalizedItem.quantity);
  const unroundedDiscountMinor = roundMinor(
    calculateDiscount(unroundedSubtotalMinor, normalizedItem.discountType, normalizedItem.discountValue)
  );
  const unroundedTaxableMinor = roundMinor(Math.max(0, unroundedSubtotalMinor - unroundedDiscountMinor));
  const unroundedTaxMinor = roundMinor((unroundedTaxableMinor * normalizedItem.gstRateBps) / MAX_BASIS_POINTS);
  const unroundedTotalMinor = roundMinor(unroundedTaxableMinor + unroundedTaxMinor);

  return {
    ...(normalizedItem.itemId ? { itemId: normalizedItem.itemId } : {}),
    name: normalizedItem.name,
    ...(normalizedItem.description ? { description: normalizedItem.description } : {}),
    ...(normalizedItem.sku ? { sku: normalizedItem.sku } : {}),
    unitPriceMinor: normalizedItem.unitPriceMinor,
    quantity: normalizedItem.quantity,
    discountType: normalizedItem.discountType,
    discountValue: normalizedItem.discountValue,
    gstRateBps: normalizedItem.gstRateBps,
    subtotalMinor: finalRoundMinor(unroundedSubtotalMinor),
    discountMinor: finalRoundMinor(unroundedDiscountMinor),
    taxableMinor: finalRoundMinor(unroundedTaxableMinor),
    taxMinor: finalRoundMinor(unroundedTaxMinor),
    totalMinor: finalRoundMinor(unroundedTotalMinor),
    unroundedSubtotalMinor,
    unroundedDiscountMinor,
    unroundedTaxableMinor,
    unroundedTaxMinor,
    unroundedTotalMinor
  };
};

export const calculateInvoiceTotals = (items: CalculationInputItem[]): InvoiceCalculationResult => {
  if (!items.length) {
    throw new Error("At least one line item is required");
  }

  const internalLineItems = items.map(calculateLineItem);

  const unroundedSubtotalMinor = internalLineItems.reduce((sum, item) => sum + item.unroundedSubtotalMinor, 0);
  const unroundedDiscountMinor = internalLineItems.reduce((sum, item) => sum + item.unroundedDiscountMinor, 0);
  const unroundedTaxableMinor = internalLineItems.reduce((sum, item) => sum + item.unroundedTaxableMinor, 0);
  const unroundedTaxMinor = internalLineItems.reduce((sum, item) => sum + item.unroundedTaxMinor, 0);
  const unroundedTotalMinor = internalLineItems.reduce((sum, item) => sum + item.unroundedTotalMinor, 0);

  const subtotalMinor = finalRoundMinor(unroundedSubtotalMinor);
  const discountMinor = finalRoundMinor(unroundedDiscountMinor);
  const taxableMinor = finalRoundMinor(unroundedTaxableMinor);
  const taxMinor = finalRoundMinor(unroundedTaxMinor);
  const totalMinor = finalRoundMinor(unroundedTotalMinor);
  const roundingAdjustmentMinor = totalMinor - finalRoundMinor(taxableMinor + taxMinor);

  return {
    lineItems: internalLineItems.map(({ unroundedSubtotalMinor: _a, unroundedDiscountMinor: _b, unroundedTaxableMinor: _c, unroundedTaxMinor: _d, unroundedTotalMinor: _e, ...lineItem }) => lineItem),
    subtotalMinor,
    discountMinor,
    taxableMinor,
    taxMinor,
    roundingAdjustmentMinor,
    totalMinor
  };
};
