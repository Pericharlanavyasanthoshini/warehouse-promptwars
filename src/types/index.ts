export type CurrencyCode = 'INR' | 'USD' | 'GBP' | 'EUR' | 'AED';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  name: string;
  flag: string;
  rateFromINR: number; // 1 INR = rateFromINR in target currency
}

export type ProductCategory =
  | 'Fashion'
  | 'Electronics'
  | 'Home & Kitchen'
  | 'Beauty'
  | 'Sports'
  | 'Grocery'
  | 'Accessories'
  | 'Footwear'
  | 'Books'
  | 'Computer Accessories';

export type StockStatus = 'In Stock' | 'Low Stock' | 'Limited Stock' | 'Critical Stock' | 'Out of Stock';

export type QualityStatus = 'Excellent' | 'Good' | 'Inspected & Certified' | 'Premium Grade';

export interface ProductReview {
  id: string;
  productId: string;
  userName: string;
  userEmail: string;
  rating: number;
  title: string;
  comment: string;
  date: string;
  verifiedPurchase: boolean;
  sentiment?: 'positive' | 'neutral' | 'negative';
}

export interface ProductVariant {
  id: string;
  name: string;
  colorName?: string;
  colorHex?: string;
  modelNumber?: string;
  designPattern?: string;
  sku: string;
  image: string;
  priceAdjustmentINR?: number;
  availableQuantity: number;
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  brand: string;
  description: string;
  priceINR: number; // Base price in INR
  originalMrpINR?: number; // M.R.P. for Amazon discount calculation
  availableQuantity: number;
  reservedQuantity: number;
  warehouseLocation: string; // e.g. WH-01 Central, WH-02 North
  zone: string; // e.g. Zone A, Zone B
  qualityStatus: QualityStatus;
  rating: number;
  reviewCount: number;
  stockStatus: StockStatus;
  reorderLevel: number;
  reorderQuantity: number;
  safetyStock: number;
  image: string;
  galleryImages?: string[];
  sku: string;
  avgDailyDemand: number;
  leadTimeDays: number;
  isBestSeller?: boolean;
  isAmazonsChoice?: boolean;
  isPrime?: boolean;
  dealBadge?: string;
  boughtInPastMonth?: string;
  variants?: ProductVariant[];
  specs?: Record<string, string>;
  features?: string[];
}

export interface CartItem {
  product: Product;
  quantity: number;
  addedAtPriceINR: number;
  initialStockWhenAdded: number;
  selectedVariant?: ProductVariant;
}

export type OrderPriority = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'NORMAL';

export type OrderStatus =
  | 'Order Placed'
  | 'Inventory Reserved'
  | 'Picking'
  | 'Packing'
  | 'Quality Check'
  | 'Ready for Dispatch'
  | 'Dispatched'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Exception / On Hold'
  | 'Cancelled';

export interface OrderItem {
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  allocatedQuantity: number;
  priceINR: number;
  image: string;
  warehouseLocation: string;
  zone: string;
  variantName?: string;
  variantModel?: string;
}

export interface TimelineStage {
  stage: OrderStatus;
  timestamp: string;
  completed: boolean;
  notes?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: {
    address: string;
    city: string;
    state: string;
    pinCode: string;
  };
  items: OrderItem[];
  currency: CurrencyCode;
  totalINR: number;
  totalInCurrency: number;
  exchangeRate: number;
  priority: OrderPriority;
  priorityScore: number;
  priorityReason: string;
  status: OrderStatus;
  createdAt: string;
  estimatedFulfillment: string;
  deliveryOption: 'Standard' | 'Express Priority';
  timeline: TimelineStage[];
  carrier?: string;
  trackingNumber?: string;
  assignedWarehouse: string;
  pickingRoute?: string[];
  exceptionReason?: string;
  notes?: string;
}

export interface PickingTask {
  id: string;
  orderId: string;
  orderNumber: string;
  priority: OrderPriority;
  itemCount: number;
  warehouse: string;
  zones: string[];
  suggestedRoute: string;
  status: 'Pending' | 'In Progress' | 'Picked';
  startedAt?: string;
  completedAt?: string;
  pickerName: string;
}

export interface PackingTask {
  id: string;
  orderId: string;
  orderNumber: string;
  priority: OrderPriority;
  packageType: 'Small Polybag' | 'Medium Corrugated Box' | 'Heavy Duty Box' | 'Fragile Thermal Pack';
  packageCount: number;
  status: 'Pending' | 'Packing' | 'Packed';
  packerName: string;
  startedAt?: string;
  completedAt?: string;
}

export interface QualityCheckItem {
  id: string;
  orderId: string;
  orderNumber: string;
  skuChecked: boolean;
  quantityChecked: boolean;
  conditionChecked: boolean;
  packagingChecked: boolean;
  barcodeChecked: boolean;
  status: 'Pending' | 'Passed' | 'Failed';
  inspector: string;
  notes?: string;
  failedReason?: string;
  checkedAt?: string;
}

export interface ExceptionLog {
  id: string;
  orderId?: string;
  orderNumber?: string;
  productId?: string;
  productName?: string;
  sku?: string;
  type: 'Damaged Item' | 'Missing Item' | 'Quality Failure' | 'Inventory Mismatch' | 'Stock Shortage';
  severity: 'Critical' | 'High' | 'Medium';
  whatHappened: string;
  whyItHappened: string;
  decisionMade: string;
  recommendedAction: string;
  status: 'Active' | 'Investigating' | 'Resolved';
  createdAt: string;
  resolvedAt?: string;
}

export interface SmartDecision {
  id: string;
  category: 'Inventory Allocation' | 'Low-Stock Replenishment' | 'Priority Resolution' | 'Bottleneck Relief' | 'QC Exception';
  severity: 'Critical' | 'Attention' | 'Healthy' | 'Exception';
  title: string;
  whatHappened: string;
  whyItHappened: string;
  decisionMade: string;
  recommendedAction: string;
  relatedEntityId?: string;
  timestamp: string;
  actionTaken?: boolean;
}

export interface ReorderRecommendation {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  currentStock: number;
  reorderLevel: number;
  safetyStock: number;
  pendingDemand: number;
  recommendedQuantity: number;
  formulaExplanation: string;
  priority: 'Critical' | 'High' | 'Normal';
  status: 'Pending Approval' | 'PO Created' | 'Received';
}

export interface NotificationItem {
  id: string;
  type: 'stock_critical' | 'stock_low' | 'order_placed' | 'order_stage' | 'qc_issue' | 'bottleneck' | 'reorder';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  linkTab?: string;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  preferredCurrency: CurrencyCode;
  preferredLanguage?: string;
}

export type SupportedLanguage =
  | 'en'
  | 'hi'
  | 'es'
  | 'fr'
  | 'de'
  | 'te'
  | 'ta'
  | 'ar'
  | 'ja'
  | 'bn'
  | 'mr';

