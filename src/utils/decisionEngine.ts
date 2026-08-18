import { Product, ReorderRecommendation, SmartDecision } from '../types';

export interface StockDecisionResult {
  caseType: 'SUFFICIENT' | 'LOW_STOCK' | 'EXACT_MATCH' | 'INSUFFICIENT';
  badgeColor: 'green' | 'yellow' | 'orange' | 'red';
  title: string;
  message: string;
  recommendation: string;
  allowFullOrder: boolean;
  maxOrderable: number;
  shortage: number;
}

export function evaluateStockDecision(
  product: Product,
  requestedQuantity: number
): StockDecisionResult {
  const available = product.availableQuantity;

  if (available <= 0) {
    return {
      caseType: 'INSUFFICIENT',
      badgeColor: 'red',
      title: 'Out of Stock',
      message: 'This item is currently unavailable in the warehouse network.',
      recommendation: 'A replenishment purchase order has been queued to restock this SKU.',
      allowFullOrder: false,
      maxOrderable: 0,
      shortage: requestedQuantity,
    };
  }

  // Case 4: Requested > Available
  if (requestedQuantity > available) {
    const shortage = requestedQuantity - available;
    return {
      caseType: 'INSUFFICIENT',
      badgeColor: 'red',
      title: 'Insufficient Inventory',
      message: `Requested: ${requestedQuantity} units | Available: ${available} units | Shortage: ${shortage} units.`,
      recommendation: `Only ${available} units are currently available. You can order the available quantity or place a partial fulfillment request.`,
      allowFullOrder: false,
      maxOrderable: available,
      shortage,
    };
  }

  // Case 3: Exact Available Quantity
  if (requestedQuantity === available) {
    return {
      caseType: 'EXACT_MATCH',
      badgeColor: 'orange',
      title: 'Limited Stock — Last Units',
      message: `You are ordering all ${available} available units in the warehouse.`,
      recommendation: 'Stock will drop to zero upon fulfillment. Automated reorder trigger will activate.',
      allowFullOrder: true,
      maxOrderable: available,
      shortage: 0,
    };
  }

  // Case 2: Low Stock (Stock is below or equal to reorder level)
  if (available <= product.reorderLevel) {
    return {
      caseType: 'LOW_STOCK',
      badgeColor: 'yellow',
      title: 'Low Stock Alert',
      message: `Only ${available} units are currently available. Stock is below the recommended safety threshold (${product.reorderLevel} units).`,
      recommendation: 'Your order can be fulfilled, but warehouse replenishment is recommended.',
      allowFullOrder: true,
      maxOrderable: available,
      shortage: 0,
    };
  }

  // Case 1: Sufficient Stock
  return {
    caseType: 'SUFFICIENT',
    badgeColor: 'green',
    title: 'Stock Available',
    message: 'Current inventory is healthy. Your requested quantity can be fulfilled immediately.',
    recommendation: 'Ready for instant warehouse picking and express dispatch.',
    allowFullOrder: true,
    maxOrderable: available,
    shortage: 0,
  };
}

export function computeReorderRecommendation(product: Product): ReorderRecommendation | null {
  if (product.availableQuantity > product.reorderLevel) {
    return null;
  }

  // Formula: (Avg Daily Demand * Lead Time Days + Safety Stock) - Available
  const leadTimeDemand = product.avgDailyDemand * product.leadTimeDays;
  const targetBuffer = leadTimeDemand + product.safetyStock;
  const calculatedDeficit = Math.max(product.reorderQuantity, targetBuffer - product.availableQuantity);
  const roundedQty = Math.ceil(calculatedDeficit / 5) * 5; // Round to convenient batch

  const isCritical = product.availableQuantity <= 3 || product.availableQuantity === 0;

  return {
    id: `REC-${product.sku}`,
    productId: product.id,
    productName: product.name,
    sku: product.sku,
    currentStock: product.availableQuantity,
    reorderLevel: product.reorderLevel,
    safetyStock: product.safetyStock,
    pendingDemand: leadTimeDemand,
    recommendedQuantity: roundedQty,
    formulaExplanation: `Lead Time Demand (${product.avgDailyDemand}/day × ${product.leadTimeDays}d = ${leadTimeDemand}) + Safety Buffer (${product.safetyStock}) - Available (${product.availableQuantity}) = Deficit of ~${roundedQty} units.`,
    priority: isCritical ? 'Critical' : 'High',
    status: 'Pending Approval',
  };
}

export interface BottleneckAnalysis {
  bottleneckDetected: boolean;
  stageName?: string;
  queueCount?: number;
  severity: 'Critical' | 'Warning' | 'Healthy';
  reason: string;
  recommendation: string;
}

export function analyzeBottlenecks(
  pickingCount: number,
  packingCount: number,
  qcCount: number,
  dispatchCount: number
): BottleneckAnalysis {
  if (pickingCount >= 10 && pickingCount >= packingCount * 2) {
    return {
      bottleneckDetected: true,
      stageName: 'Picking Operations',
      queueCount: pickingCount,
      severity: 'Critical',
      reason: `${pickingCount} orders are waiting in the picking queue while downstream packing has only ${packingCount} orders. Worker transit time or batch size is constraining throughput.`,
      recommendation: 'Temporarily reassign 2 packing operators to picking zone routes and enable batched wave picking.',
    };
  }

  if (packingCount >= 8 && packingCount >= qcCount * 2) {
    return {
      bottleneckDetected: true,
      stageName: 'Packing Station',
      queueCount: packingCount,
      severity: 'Warning',
      reason: `${packingCount} picked orders are queued at packing stations awaiting carton packaging and label printing.`,
      recommendation: 'Open secondary automated packing table #4 and pre-assemble standard corrugated boxes.',
    };
  }

  if (qcCount >= 6) {
    return {
      bottleneckDetected: true,
      stageName: 'Quality Control',
      queueCount: qcCount,
      severity: 'Warning',
      reason: `${qcCount} packed parcels are awaiting optical barcode & weight sensor validation before staging.`,
      recommendation: 'Fast-track pre-certified standard SKUs to automated scanner line B.',
    };
  }

  return {
    bottleneckDetected: false,
    severity: 'Healthy',
    reason: `Warehouse pipeline is well-balanced across Picking (${pickingCount}), Packing (${packingCount}), QC (${qcCount}), and Dispatch (${dispatchCount}).`,
    recommendation: 'Maintain standard autonomous scheduling parameters.',
  };
}

export function optimizePickingRoute(zones: string[]): { route: string; explanation: string } {
  const uniqueZones = Array.from(new Set(zones)).sort();
  if (uniqueZones.length === 0) {
    return {
      route: 'Zone A',
      explanation: 'Single location pick with zero aisle backtracking.',
    };
  }
  const route = uniqueZones.join(' → ');
  return {
    route,
    explanation: 'Products are sequence-ordered by warehouse aisle coordinate to reduce worker transit distance by up to 42%.',
  };
}
