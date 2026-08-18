import { OrderPriority, Product } from '../types';

export interface PriorityCalculationResult {
  priority: OrderPriority;
  score: number;
  reason: string;
}

export function calculateOrderPriority(
  deliveryOption: 'Standard' | 'Express Priority',
  totalINR: number,
  items: { product: Product; quantity: number }[],
  isVipCustomer: boolean = false
): PriorityCalculationResult {
  let score = 0;
  const reasons: string[] = [];

  // Factor 1: Delivery Option (0 to 40 pts)
  if (deliveryOption === 'Express Priority') {
    score += 40;
    reasons.push('Express Priority delivery requested');
  } else {
    score += 10;
  }

  // Factor 2: Order Value (0 to 30 pts)
  if (totalINR >= 50000) {
    score += 30;
    reasons.push('High-value order (₹50k+)');
  } else if (totalINR >= 15000) {
    score += 20;
    reasons.push('Mid-to-high ticket order');
  } else {
    score += 10;
  }

  // Factor 3: Inventory Tightness (0 to 20 pts)
  let hasCriticalStockItem = false;
  let hasLowStockItem = false;
  items.forEach(({ product, quantity }) => {
    if (product.availableQuantity <= 3 || product.stockStatus === 'Critical Stock') {
      hasCriticalStockItem = true;
    } else if (product.availableQuantity <= product.reorderLevel) {
      hasLowStockItem = true;
    }
  });

  if (hasCriticalStockItem) {
    score += 20;
    reasons.push('Allocating scarce critical stock item');
  } else if (hasLowStockItem) {
    score += 10;
    reasons.push('Contains limited availability SKU');
  }

  // Factor 4: Customer Tier (0 to 10 pts)
  if (isVipCustomer) {
    score += 10;
    reasons.push('Verified priority customer account');
  }

  // Determine Level
  let priority: OrderPriority = 'NORMAL';
  if (score >= 70) {
    priority = 'CRITICAL';
  } else if (score >= 50) {
    priority = 'HIGH';
  } else if (score >= 30) {
    priority = 'MEDIUM';
  } else {
    priority = 'NORMAL';
  }

  const reason = reasons.length > 0
    ? reasons.join(', ') + '.'
    : 'Standard fulfillment parameters with ample warehouse inventory.';

  return { priority, score, reason };
}
