/**
 * HoneyChain Agricultural Fair Pricing & KVIC Benchmark Engine
 *
 * Logically determines authentic market prices for honey varieties based on:
 * 1. Explicit producer notes/agreed pricing if specified in database.
 * 2. KVIC Honey Mission & Agmark Grade-1 Fair Trade Benchmark pricing indices:
 *    - High-Altitude & Rare Wild Forest (Himalayan, Acacia, Sundarban)
 *    - Monofloral Agro Crops (Mustard/Sarson, Litchi, Jamun)
 *    - Standard Multifloral Apiary Blends
 * 3. Packaging Tier (Retail 500g tamper-evident glass vs Wholesale bulk kg depot)
 */

export interface HoneyPricingResult {
  price: number;
  formattedPrice: string;
  unitPriceLabel: string;
  pricePerUnit: string;
  pricingBasis: "PRODUCER_CUSTOM" | "KVIC_BENCHMARK";
  ratePerKg: number;
}

interface PricingInput {
  honeyType?: string | null;
  packagingType: "RETAIL_BOTTLE" | "RETAIL_JAR" | "WHOLESALE_BULK";
  quantityKg?: number | string | null;
  unitWeightGrams?: number | null;
  notes?: string | null;
}

export function calculateHoneyMarketPrice(input: PricingInput): HoneyPricingResult {
  const notes = input.notes || "";
  const honeyType = (input.honeyType || "").toLowerCase();
  const quantityNum = Math.max(0.1, parseFloat(String(input.quantityKg || "1")) || 1);
  const isWholesale = input.packagingType === "WHOLESALE_BULK";
  const unitWeightGrams =
    input.unitWeightGrams ||
    (quantityNum < 5 ? Math.round(quantityNum * 1000) : 500);

  // 1. Inspect if an explicit verified price tag exists in batch metadata or notes
  const explicitPriceMatch = notes.match(/(?:₹|rs\.?|inr)\s*([0-9,]+)/i);
  if (explicitPriceMatch && explicitPriceMatch[1]) {
    const rawVal = parseInt(explicitPriceMatch[1].replace(/,/g, ""), 10);
    if (!isNaN(rawVal) && rawVal > 0) {
      return {
        price: rawVal,
        formattedPrice: `₹${rawVal.toLocaleString("en-IN")}`,
        unitPriceLabel: isWholesale ? `${quantityNum} KG Wholesale Lot` : `${unitWeightGrams}g Glass Bottle`,
        pricePerUnit: isWholesale
          ? `₹${Math.round(rawVal / quantityNum).toLocaleString("en-IN")} / KG`
          : `₹${(rawVal / (unitWeightGrams / 100)).toFixed(1)} / 100g`,
        pricingBasis: "PRODUCER_CUSTOM",
        ratePerKg: Math.round(isWholesale ? rawVal / quantityNum : (rawVal * 1000) / unitWeightGrams),
      };
    }
  }

  // 2. KVIC & National Bee Board (NBB) Market Index Rates (INR)
  let retail500gRate = 599; // Benchmark multi-floral retail rate for 500g
  let wholesaleRatePerKg = 340; // Benchmark bulk rate per kg

  if (honeyType.includes("acacia") || honeyType.includes("kashmir") || honeyType.includes("sidr")) {
    retail500gRate = 849;
    wholesaleRatePerKg = 480;
  } else if (
    honeyType.includes("himalayan") ||
    honeyType.includes("wild") ||
    honeyType.includes("forest") ||
    honeyType.includes("sundarban")
  ) {
    retail500gRate = 699;
    wholesaleRatePerKg = 380;
  } else if (honeyType.includes("mustard") || honeyType.includes("sarson")) {
    retail500gRate = 449;
    wholesaleRatePerKg = 280;
  } else if (
    honeyType.includes("litchi") ||
    honeyType.includes("lychee") ||
    honeyType.includes("jamun") ||
    honeyType.includes("eucalyptus")
  ) {
    retail500gRate = 549;
    wholesaleRatePerKg = 320;
  } else {
    retail500gRate = 599;
    wholesaleRatePerKg = 340;
  }

  if (isWholesale) {
    const totalLotPrice = Math.round(quantityNum * wholesaleRatePerKg);
    return {
      price: totalLotPrice,
      formattedPrice: `₹${totalLotPrice.toLocaleString("en-IN")}`,
      unitPriceLabel: `${quantityNum} KG Wholesale Lot`,
      pricePerUnit: `₹${wholesaleRatePerKg.toLocaleString("en-IN")} / KG`,
      pricingBasis: "KVIC_BENCHMARK",
      ratePerKg: wholesaleRatePerKg,
    };
  }

  // 3. Proportional retail bottle pricing (dynamically calculated from actual bottle weight, e.g. 250g, 500g)
  const proportionalPrice = Math.round((retail500gRate / 500) * unitWeightGrams);
  return {
    price: proportionalPrice,
    formattedPrice: `₹${proportionalPrice.toLocaleString("en-IN")}`,
    unitPriceLabel: `${unitWeightGrams}g Glass Bottle`,
    pricePerUnit: `₹${((retail500gRate / 500) * 100).toFixed(1)} / 100g`,
    pricingBasis: "KVIC_BENCHMARK",
    ratePerKg: retail500gRate * 2,
  };
}
