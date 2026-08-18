import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  CurrencyCode,
  CartItem,
  ExceptionLog,
  NotificationItem,
  Order,
  OrderStatus,
  Product,
  ProductCategory,
  ProductReview,
  ProductVariant,
  SmartDecision,
  UserProfile,
  SupportedLanguage,
} from '../types';
import {
  INITIAL_EXCEPTIONS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
  INITIAL_SMART_DECISIONS,
  INITIAL_USER_PROFILE,
} from '../data/mockData';
import { convertPrice } from '../utils/currency';
import { calculateOrderPriority } from '../utils/prioritization';
import { analyzeBottlenecks, computeReorderRecommendation, optimizePickingRoute } from '../utils/decisionEngine';
import { getTranslation } from '../utils/translations';

export interface ToastItem {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'warning' | 'error' | 'info';
}

interface AppContextType {
  // Language & Localization
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: (key: string, fallback?: string) => string;

  // AI Voice Assistant
  isVoiceAssistantOpen: boolean;
  setIsVoiceAssistantOpen: (open: boolean) => void;
  executeVoiceAction: (action: { type: string; payload?: string }) => void;

  // Navigation & UI
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedCategory: ProductCategory | 'All';
  setSelectedCategory: (cat: ProductCategory | 'All') => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedProductDetail: Product | null;
  setSelectedProductDetail: (p: Product | null) => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
  firstTimeWelcomeOpen: boolean;
  setFirstTimeWelcomeOpen: (open: boolean) => void;
  
  // Currency
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;

  // Products & Inventory
  products: Product[];
  updateProductStock: (productId: string, quantityChange: number) => void;
  replenishProductStock: (productId: string, quantityToAdd: number) => void;

  // Cart
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number, selectedVariant?: ProductVariant) => boolean;
  updateCartQuantity: (productId: string, quantity: number, variantId?: string) => boolean;
  removeFromCart: (productId: string, variantId?: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotalINR: number;

  // Orders
  orders: Order[];
  createOrder: (checkoutData: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    shippingAddress: {
      address: string;
      city: string;
      state: string;
      pinCode: string;
    };
    deliveryOption: 'Standard' | 'Express Priority';
  }) => Order | null;
  advanceOrderStatus: (orderId: string, nextStatus?: OrderStatus) => void;
  cancelOrder: (orderId: string, reason?: string) => void;

  // Warehouse operations
  startPicking: (orderId: string) => void;
  markPicked: (orderId: string) => void;
  startPacking: (orderId: string) => void;
  markPacked: (orderId: string) => void;
  passQualityCheck: (orderId: string, inspectorName?: string) => void;
  failQualityCheck: (orderId: string, reason: string, issueType?: ExceptionLog['type']) => void;
  dispatchOrder: (orderId: string, carrier?: string) => void;
  deliverOrder: (orderId: string) => void;

  // Exceptions & Decisions
  exceptions: ExceptionLog[];
  resolveException: (exceptionId: string, resolutionDecision: string) => void;
  smartDecisions: SmartDecision[];
  addSmartDecision: (decision: Omit<SmartDecision, 'id' | 'timestamp'>) => void;
  markDecisionActionTaken: (decisionId: string) => void;
  runInteractiveDemoScenario: () => void;

  // Reviews
  reviews: ProductReview[];
  addReview: (review: Omit<ProductReview, 'id' | 'date'>) => void;

  // Notifications
  notifications: NotificationItem[];
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;

  // User Profile
  userProfile: UserProfile;
  updateUserProfile: (profile: Partial<UserProfile>) => void;

  // Toasts
  toasts: ToastItem[];
  addToast: (toast: { title: string; message: string; type?: 'success' | 'warning' | 'error' | 'info' }) => void;
  removeToast: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Localization & Language
  const [language, setLanguageState] = useState<SupportedLanguage>(() => {
    const saved = localStorage.getItem('smartwarehouse_lang');
    return (saved as SupportedLanguage) || 'en';
  });

  const setLanguage = (lang: SupportedLanguage) => {
    setLanguageState(lang);
    localStorage.setItem('smartwarehouse_lang', lang);
  };

  const t = (key: string, fallback?: string) => {
    return getTranslation(language, key, fallback);
  };

  // AI Voice Assistant
  const [isVoiceAssistantOpen, setIsVoiceAssistantOpen] = useState<boolean>(false);

  // Navigation
  const [activeTab, setActiveTab] = useState<string>('home');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedProductDetail, setSelectedProductDetail] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);

  // Welcome modal
  const [firstTimeWelcomeOpen, setFirstTimeWelcomeOpen] = useState<boolean>(() => {
    const seen = localStorage.getItem('smartstock_welcome_seen');
    return !seen;
  });

  // Currency
  const [currency, setCurrencyState] = useState<CurrencyCode>(() => {
    const saved = localStorage.getItem('smartstock_currency');
    return (saved as CurrencyCode) || 'INR';
  });

  const setCurrency = (c: CurrencyCode) => {
    setCurrencyState(c);
    localStorage.setItem('smartstock_currency', c);
  };

  // Products
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);

  // Cart
  const [cart, setCart] = useState<CartItem[]>([]);

  // Orders
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);

  // Decisions & Exceptions
  const [smartDecisions, setSmartDecisions] = useState<SmartDecision[]>(INITIAL_SMART_DECISIONS);
  const [exceptions, setExceptions] = useState<ExceptionLog[]>(INITIAL_EXCEPTIONS);

  // Reviews
  const [reviews, setReviews] = useState<ProductReview[]>(INITIAL_REVIEWS);

  // Notifications
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'notif-1',
      type: 'stock_critical',
      title: 'Critical Stock Alert',
      message: 'Tactile Mechanical Keyboard is down to 2 units in WH-02.',
      timestamp: '10 mins ago',
      read: false,
      linkTab: 'decisions',
    },
    {
      id: 'notif-2',
      type: 'bottleneck',
      title: 'Picking Surge Notice',
      message: 'WH-01 picking queue is experiencing higher than normal volume.',
      timestamp: '25 mins ago',
      read: false,
      linkTab: 'warehouse',
    },
    {
      id: 'notif-3',
      type: 'order_stage',
      title: 'Order Delivered',
      message: 'Order ORD-2026-1038 was successfully delivered to Sarah Chen.',
      timestamp: '1 hour ago',
      read: true,
      linkTab: 'orders',
    },
  ]);

  // User Profile
  const [userProfile, setUserProfile] = useState<UserProfile>(INITIAL_USER_PROFILE);

  // Toasts
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = ({
    title,
    message,
    type = 'info',
  }: {
    title: string;
    message: string;
    type?: 'success' | 'warning' | 'error' | 'info';
  }) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const addNotification = (item: Omit<NotificationItem, 'id' | 'timestamp' | 'read'>) => {
    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      ...item,
      timestamp: 'Just now',
      read: false,
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  // Helper to re-evaluate stock status
  const evaluateProductStockStatus = (p: Product, newQty: number): Product => {
    let status = p.stockStatus;
    if (newQty <= 0) {
      status = 'Out of Stock';
    } else if (newQty <= 3) {
      status = 'Critical Stock';
    } else if (newQty <= p.reorderLevel) {
      status = 'Low Stock';
    } else {
      status = 'In Stock';
    }
    return {
      ...p,
      availableQuantity: Math.max(0, newQty),
      stockStatus: status,
    };
  };

  // Stock updates
  const updateProductStock = (productId: string, quantityChange: number) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === productId) {
          const updated = evaluateProductStockStatus(p, p.availableQuantity + quantityChange);
          return updated;
        }
        return p;
      })
    );
  };

  // Replenishment Action
  const replenishProductStock = (productId: string, quantityToAdd: number) => {
    let replenishedName = '';
    let newTotal = 0;
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === productId) {
          replenishedName = p.name;
          const updated = evaluateProductStockStatus(p, p.availableQuantity + quantityToAdd);
          newTotal = updated.availableQuantity;
          return updated;
        }
        return p;
      })
    );

    addToast({
      title: 'Warehouse Stock Replenished',
      message: `Added +${quantityToAdd} units to ${replenishedName}. Total inventory is now ${newTotal} units.`,
      type: 'success',
    });

    addNotification({
      type: 'reorder',
      title: 'Inventory Replenishment Received',
      message: `WH Received +${quantityToAdd} units for ${replenishedName}. Stock status updated.`,
      linkTab: 'warehouse',
    });

    // Add smart decision record
    addSmartDecision({
      category: 'Low-Stock Replenishment',
      severity: 'Healthy',
      title: `Warehouse Replenishment Completed for ${replenishedName}`,
      whatHappened: `Inbound PO received +${quantityToAdd} fresh inventory units.`,
      whyItHappened: `Replenishment threshold triggered by automated stock monitoring.`,
      decisionMade: `Safely restocked to active pick bins in ${products.find((p) => p.id === productId)?.warehouseLocation || 'Central Hub'}.`,
      recommendedAction: 'All backorders and pending allocations can now proceed normally.',
    });
  };

  // Cart operations
  const addToCart = (product: Product, quantity: number = 1, selectedVariant?: ProductVariant): boolean => {
    const variantId = selectedVariant?.id;
    const currentInCart = cart
      .filter((item) => item.product.id === product.id && item.selectedVariant?.id === variantId)
      .reduce((sum, item) => sum + item.quantity, 0);
    const requestedTotal = currentInCart + quantity;

    const maxStock = selectedVariant ? selectedVariant.availableQuantity : product.availableQuantity;

    if (requestedTotal > maxStock) {
      addToast({
        title: 'Stock Limit Reached',
        message: `Only ${maxStock} units available for ${selectedVariant?.name || product.name}. You already have ${currentInCart} in your cart.`,
        type: 'warning',
      });
      return false;
    }

    const effectivePriceINR = product.priceINR + (selectedVariant?.priceAdjustmentINR || 0);

    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id && item.selectedVariant?.id === variantId
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: requestedTotal,
        };
        return updated;
      }
      return [
        ...prev,
        {
          product,
          quantity,
          addedAtPriceINR: effectivePriceINR,
          initialStockWhenAdded: maxStock,
          selectedVariant,
        },
      ];
    });

    addToast({
      title: 'Added to Cart',
      message: `${quantity} × ${selectedVariant ? `${product.name} (${selectedVariant.name})` : product.name} reserved in your session.`,
      type: 'success',
    });

    return true;
  };

  const updateCartQuantity = (productId: string, quantity: number, variantId?: string): boolean => {
    if (quantity <= 0) {
      removeFromCart(productId, variantId);
      return true;
    }

    const prod = products.find((p) => p.id === productId);
    if (!prod) return false;

    const cartItem = cart.find(
      (item) => item.product.id === productId && (!variantId || item.selectedVariant?.id === variantId)
    );
    const maxStock = cartItem?.selectedVariant ? cartItem.selectedVariant.availableQuantity : prod.availableQuantity;

    if (quantity > maxStock) {
      addToast({
        title: 'Insufficient Stock',
        message: `Cannot increase to ${quantity}. Only ${maxStock} units currently available.`,
        type: 'warning',
      });
      return false;
    }

    setCart((prev) =>
      prev.map((item) => {
        if (item.product.id === productId && (!variantId || item.selectedVariant?.id === variantId)) {
          return { ...item, quantity };
        }
        return item;
      })
    );
    return true;
  };

  const removeFromCart = (productId: string, variantId?: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.product.id === productId && (!variantId || item.selectedVariant?.id === variantId)))
    );
    addToast({
      title: 'Item Removed',
      message: 'Item removed from your shopping cart.',
      type: 'info',
    });
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotalINR = cart.reduce((sum, item) => {
    const itemPrice = item.addedAtPriceINR || item.product.priceINR;
    return sum + itemPrice * item.quantity;
  }, 0);

  // Order Placement & Inventory Allocation
  const createOrder = (checkoutData: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    shippingAddress: {
      address: string;
      city: string;
      state: string;
      pinCode: string;
    };
    deliveryOption: 'Standard' | 'Express Priority';
  }): Order | null => {
    if (cart.length === 0) return null;

    // Step 1: Inventory verification & lock check
    for (const item of cart) {
      const liveProduct = products.find((p) => p.id === item.product.id);
      const maxStock = item.selectedVariant ? item.selectedVariant.availableQuantity : (liveProduct?.availableQuantity ?? 0);
      if (!liveProduct || item.quantity > maxStock) {
        addToast({
          title: 'Inventory Changed',
          message: `Stock for ${item.product.name} changed before checkout. Please review cart.`,
          type: 'error',
        });
        return null;
      }
    }

    // Step 2: Compute Order Priority
    const priorityResult = calculateOrderPriority(
      checkoutData.deliveryOption,
      cartSubtotalINR,
      cart.map((i) => ({ product: i.product, quantity: i.quantity })),
      checkoutData.customerEmail === userProfile.email
    );

    // Step 3: Build Authentic Amazon Order Number (e.g. 402-8829102-9912041)
    const p1 = Math.floor(100 + Math.random() * 900);
    const p2 = Math.floor(1000000 + Math.random() * 9000000);
    const p3 = Math.floor(1000000 + Math.random() * 9000000);
    const orderNum = `${p1}-${p2}-${p3}`;
    const nowIso = new Date().toISOString();

    const orderItems = cart.map((item) => {
      const itemPrice = item.addedAtPriceINR || item.product.priceINR;
      return {
        productId: item.product.id,
        productName: item.product.name,
        sku: item.selectedVariant?.sku || item.product.sku,
        quantity: item.quantity,
        allocatedQuantity: item.quantity,
        priceINR: itemPrice,
        image: item.selectedVariant?.image || item.product.image,
        warehouseLocation: item.product.warehouseLocation,
        zone: item.product.zone,
        variantName: item.selectedVariant?.name,
        variantModel: item.selectedVariant?.modelNumber,
      };
    });

    const assignedWarehouse = orderItems[0]?.warehouseLocation || 'WH-01 Central Hub';
    const uniqueZones: string[] = Array.from(new Set(orderItems.map((i) => i.zone)));

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: orderNum,
      customerName: checkoutData.customerName,
      customerEmail: checkoutData.customerEmail,
      customerPhone: checkoutData.customerPhone,
      shippingAddress: checkoutData.shippingAddress,
      items: orderItems,
      currency,
      totalINR: cartSubtotalINR,
      totalInCurrency: convertPrice(cartSubtotalINR, currency),
      exchangeRate: 1,
      priority: priorityResult.priority,
      priorityScore: priorityResult.score,
      priorityReason: priorityResult.reason,
      status: 'Order Placed',
      createdAt: nowIso,
      estimatedFulfillment:
        checkoutData.deliveryOption === 'Express Priority'
          ? 'Guaranteed Tomorrow by 11:00 AM'
          : 'In 2 Days by 5:00 PM',
      deliveryOption: checkoutData.deliveryOption,
      carrier: 'SmartWarehouse Express Logistics',
      trackingNumber: `TRK-SWH-${Math.floor(100000 + Math.random() * 900000)}`,
      assignedWarehouse,
      pickingRoute: uniqueZones,
      timeline: [
        { stage: 'Order Placed', timestamp: 'Just now', completed: true, notes: 'Payment verified. Real-time multi-zone inventory lock applied.' },
        { stage: 'Inventory Reserved', timestamp: 'Just now', completed: true, notes: `Stock guaranteed in ${assignedWarehouse}.` },
        { stage: 'Picking', timestamp: 'Queued', completed: false, notes: 'Picking wave queued for station' },
        { stage: 'Packing', timestamp: 'Pending', completed: false },
        { stage: 'Quality Check', timestamp: 'Pending', completed: false },
        { stage: 'Ready for Dispatch', timestamp: 'Pending', completed: false },
        { stage: 'Dispatched', timestamp: 'Pending', completed: false },
        { stage: 'Delivered', timestamp: 'Pending', completed: false },
      ],
    };

    // Step 4: Deduct Inventory & Reserve Stock
    setProducts((prev) =>
      prev.map((p) => {
        const cartItem = cart.find((i) => i.product.id === p.id);
        if (cartItem) {
          const newAvail = p.availableQuantity - cartItem.quantity;
          const newReserved = p.reservedQuantity + cartItem.quantity;
          const updated = evaluateProductStockStatus(
            {
              ...p,
              reservedQuantity: newReserved,
            },
            newAvail
          );
          return updated;
        }
        return p;
      })
    );

    // Step 5: Save Order to List
    setOrders((prev) => [newOrder, ...prev]);
    clearCart();

    // Step 6: Trigger Smart Decisions & Notifications
    addNotification({
      type: 'order_placed',
      title: 'New Order Placed',
      message: `Order #${orderNum} (${priorityResult.priority} Priority) allocated and queued for picking.`,
      linkTab: 'orders',
    });

    // Check if any product went below reorder level to trigger smart decision
    cart.forEach((item) => {
      const prod = products.find((p) => p.id === item.product.id);
      if (prod && prod.availableQuantity - item.quantity <= prod.reorderLevel) {
        const remaining = Math.max(0, prod.availableQuantity - item.quantity);
        addSmartDecision({
          category: 'Low-Stock Replenishment',
          severity: remaining <= 3 ? 'Critical' : 'Attention',
          title: `Low Stock Trigger for ${prod.name}`,
          whatHappened: `Order ${orderNum} reduced available stock to ${remaining} units (below reorder threshold of ${prod.reorderLevel}).`,
          whyItHappened: `Demand surge from active order fulfillment.`,
          decisionMade: `Reserved ${item.quantity} units for ${orderNum} and queued replenishment recommendation.`,
          recommendedAction: `Procure ${prod.reorderQuantity} units via Purchase Order.`,
        });
      }
    });

    return newOrder;
  };

  // Advanced Order Status Progression
  const advanceOrderStatus = (orderId: string, nextStatus?: OrderStatus) => {
    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id === orderId) {
          const stages: OrderStatus[] = [
            'Order Placed',
            'Inventory Reserved',
            'Picking',
            'Packing',
            'Quality Check',
            'Ready for Dispatch',
            'Dispatched',
            'Out for Delivery',
            'Delivered',
          ];
          const currentIndex = stages.indexOf(ord.status);
          const targetStatus = nextStatus || (currentIndex < stages.length - 1 ? stages[currentIndex + 1] : ord.status);

          const updatedTimeline = ord.timeline.map((t) => {
            const tIndex = stages.indexOf(t.stage);
            const targetIndex = stages.indexOf(targetStatus);
            if (tIndex <= targetIndex) {
              return {
                ...t,
                completed: true,
                timestamp: t.timestamp === 'Pending' || t.timestamp === 'Queued' ? 'Just now' : t.timestamp,
              };
            }
            return t;
          });

          return {
            ...ord,
            status: targetStatus,
            timeline: updatedTimeline,
          };
        }
        return ord;
      })
    );
  };

  const cancelOrder = (orderId: string, reason: string = 'Cancelled by Customer') => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    // Restore stock
    setProducts((prev) =>
      prev.map((p) => {
        const orderItem = order.items.find((item) => item.productId === p.id);
        if (orderItem) {
          const restoredAvail = p.availableQuantity + orderItem.quantity;
          const restoredReserved = Math.max(0, p.reservedQuantity - orderItem.quantity);
          return evaluateProductStockStatus(
            {
              ...p,
              reservedQuantity: restoredReserved,
            },
            restoredAvail
          );
        }
        return p;
      })
    );

    setOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          return {
            ...o,
            status: 'Cancelled',
            exceptionReason: reason,
          };
        }
        return o;
      })
    );

    addToast({
      title: 'Order Cancelled',
      message: `Order #${order.orderNumber} cancelled. Inventory units restored to warehouse.`,
      type: 'info',
    });
  };

  // Warehouse operations implementation
  const startPicking = (orderId: string) => {
    advanceOrderStatus(orderId, 'Picking');
    const order = orders.find((o) => o.id === orderId);
    addToast({
      title: 'Picking Started',
      message: `Picker dispatched on route ${order?.pickingRoute?.join(' → ') || 'Zone A'}.`,
      type: 'info',
    });
  };

  const markPicked = (orderId: string) => {
    advanceOrderStatus(orderId, 'Packing');
    addToast({
      title: 'Items Picked Successfully',
      message: `Order moved to Packing station.`,
      type: 'success',
    });
  };

  const startPacking = (orderId: string) => {
    advanceOrderStatus(orderId, 'Packing');
    addToast({
      title: 'Packing In Progress',
      message: 'Carton boxing and bubble wrap packaging initiated.',
      type: 'info',
    });
  };

  const markPacked = (orderId: string) => {
    advanceOrderStatus(orderId, 'Quality Check');
    addToast({
      title: 'Packing Completed',
      message: 'Order sealed and routed to Quality Control inspection table.',
      type: 'success',
    });
  };

  const passQualityCheck = (orderId: string, inspectorName: string = 'Elena V. (Senior QC Specialist)') => {
    advanceOrderStatus(orderId, 'Ready for Dispatch');
    const order = orders.find((o) => o.id === orderId);
    addToast({
      title: 'Quality Check Passed ✓',
      message: `Order #${order?.orderNumber} passed all 5 QC checkpoints. Staged for carrier pickup.`,
      type: 'success',
    });

    addNotification({
      type: 'order_stage',
      title: 'QC Verified & Ready',
      message: `Order #${order?.orderNumber} is certified pristine and ready for dispatch.`,
      linkTab: 'warehouse',
    });
  };

  const failQualityCheck = (orderId: string, reason: string, issueType: ExceptionLog['type'] = 'Quality Failure') => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    // Set order on hold
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          return {
            ...o,
            status: 'Exception / On Hold',
            exceptionReason: reason,
          };
        }
        return o;
      })
    );

    const firstItem = order.items[0];
    const relatedProduct = products.find((p) => p.id === firstItem?.productId);
    const hasReplacement = (relatedProduct?.availableQuantity || 0) > 0;

    const newExp: ExceptionLog = {
      id: `exp-${Date.now()}`,
      orderId: order.id,
      orderNumber: order.orderNumber,
      productId: firstItem?.productId,
      productName: firstItem?.productName,
      sku: firstItem?.sku,
      type: issueType,
      severity: 'High',
      whatHappened: `Quality inspection failure on ${order.orderNumber}: ${reason}`,
      whyItHappened: `Physical examination revealed non-conformance before outbound seal.`,
      decisionMade: hasReplacement
        ? `Found ${relatedProduct?.availableQuantity} available replacement units in safety stock. Swap unit and re-inspect.`
        : `No instantaneous replacement in ${relatedProduct?.warehouseLocation}. Notified fulfillment manager and placed order on priority hold.`,
      recommendedAction: hasReplacement
        ? 'Replace defective unit from WH reserve and resume dispatch.'
        : 'Trigger immediate priority inter-warehouse transfer.',
      status: 'Active',
      createdAt: new Date().toISOString(),
    };

    setExceptions((prev) => [newExp, ...prev]);

    addSmartDecision({
      category: 'QC Exception',
      severity: 'Exception',
      title: `QC Inspection Exception on ${order.orderNumber}`,
      whatHappened: `Item ${firstItem?.productName} failed outbound QC check (${reason}).`,
      whyItHappened: `Optical and physical seal inspection flagged a defect.`,
      decisionMade: newExp.decisionMade,
      recommendedAction: newExp.recommendedAction,
    });

    addToast({
      title: 'QC Exception Logged',
      message: `Order #${order.orderNumber} placed on hold. Decision engine generated resolution.`,
      type: 'error',
    });
  };

  const dispatchOrder = (orderId: string, carrier: string = 'BlueDart Express Logix') => {
    const trackingNum = `TRK-${carrier.substring(0, 2).toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          return {
            ...o,
            status: 'Dispatched',
            carrier,
            trackingNumber: trackingNum,
          };
        }
        return o;
      })
    );
    advanceOrderStatus(orderId, 'Dispatched');
    addToast({
      title: 'Order Dispatched 🚚',
      message: `Carrier ${carrier} assigned. Tracking: ${trackingNum}`,
      type: 'success',
    });
  };

  const deliverOrder = (orderId: string) => {
    advanceOrderStatus(orderId, 'Delivered');
    const order = orders.find((o) => o.id === orderId);
    addToast({
      title: 'Order Delivered 🎉',
      message: `Order #${order?.orderNumber} marked delivered to customer.`,
      type: 'success',
    });
  };

  // Exceptions & Smart Decision Actions
  const resolveException = (exceptionId: string, resolutionDecision: string) => {
    setExceptions((prev) =>
      prev.map((exp) => {
        if (exp.id === exceptionId) {
          return {
            ...exp,
            status: 'Resolved',
            decisionMade: resolutionDecision,
            resolvedAt: new Date().toISOString(),
          };
        }
        return exp;
      })
    );

    addToast({
      title: 'Exception Resolved',
      message: 'Warehouse exception resolved. Fulfillment operations resumed.',
      type: 'success',
    });
  };

  const addSmartDecision = (decision: Omit<SmartDecision, 'id' | 'timestamp'>) => {
    const newDecision: SmartDecision = {
      id: `dec-${Date.now()}`,
      ...decision,
      timestamp: new Date().toISOString(),
    };
    setSmartDecisions((prev) => [newDecision, ...prev]);
  };

  const markDecisionActionTaken = (decisionId: string) => {
    setSmartDecisions((prev) =>
      prev.map((d) => {
        if (d.id === decisionId) {
          return { ...d, actionTaken: true };
        }
        return d;
      })
    );
    addToast({
      title: 'Action Executed',
      message: 'Autonomous warehouse recommendation has been applied.',
      type: 'success',
    });
  };

  // Built-in Interactive Demo Scenario (Section 46)
  const runInteractiveDemoScenario = () => {
    const demoProd = products.find((p) => p.id === 'prod-elec-01') || products[0];
    
    // Simulate Priority Conflict:
    // Order A (Urgent / Express Priority) requires 5 units
    // Order B (Normal) requires 5 units
    // Available: 7 units
    
    addSmartDecision({
      category: 'Priority Resolution',
      severity: 'Critical',
      title: `COMPETITOR DEMAND SCENARIO: Scarce Stock Priority Allocation on ${demoProd.name}`,
      whatHappened: `Simultaneous surge: Urgent Order #ORD-URGENT-99 requested 5 units (Critical Priority), while Standard Order #ORD-NORM-12 requested 5 units. Total demand = 10 units vs Available = ${demoProd.availableQuantity} units.`,
      whyItHappened: `Inventory deficit of ${10 - demoProd.availableQuantity} units prevents 100% immediate fulfillment for both customers.`,
      decisionMade: `Prioritized Urgent Order #ORD-URGENT-99 with full 5 units allocation. Allocated remaining ${Math.max(0, demoProd.availableQuantity - 5)} units to Standard Order with expedited free split-shipment guarantee.`,
      recommendedAction: `Generated urgent Replenishment Purchase Order #PO-DEMO-992 for 30 units and notified standard order customer with live ETA.`,
    });

    addNotification({
      type: 'bottleneck',
      title: 'Interactive Demo Scenario Triggered',
      message: `Priority allocation engine resolved inventory conflict on ${demoProd.name}.`,
      linkTab: 'decisions',
    });

    addToast({
      title: 'Demo Scenario Executed ⚡',
      message: `Check the Smart Decisions & Warehouse tabs to see the explainable allocation results!`,
      type: 'success',
    });

    setActiveTab('decisions');
  };

  // Reviews
  const addReview = (review: Omit<ProductReview, 'id' | 'date'>) => {
    const newRev: ProductReview = {
      id: `rev-${Date.now()}`,
      ...review,
      date: 'Just now',
    };
    setReviews((prev) => [newRev, ...prev]);
    
    // Update product rating & count
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === review.productId) {
          const newCount = p.reviewCount + 1;
          const newRating = Number(((p.rating * p.reviewCount + review.rating) / newCount).toFixed(1));
          return {
            ...p,
            reviewCount: newCount,
            rating: newRating,
          };
        }
        return p;
      })
    );

    addToast({
      title: 'Review Published',
      message: 'Thank you! Your feedback helps other shoppers and warehouse quality scoring.',
      type: 'success',
    });
  };

  // Notifications
  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  // Profile
  const updateUserProfile = (profile: Partial<UserProfile>) => {
    setUserProfile((prev) => ({ ...prev, ...profile }));
    addToast({
      title: 'Profile Updated',
      message: 'Your account and address details have been saved.',
      type: 'success',
    });
  };

  // Voice Assistant Action Dispatcher
  const executeVoiceAction = (action: { type: string; payload?: string }) => {
    if (!action || !action.type || action.type === 'NONE') return;

    switch (action.type) {
      case 'NAVIGATE': {
        const tab = action.payload?.toLowerCase() || 'home';
        if (['home', 'warehouse', 'orders', 'decisions', 'analytics', 'reviews', 'profile'].includes(tab)) {
          setActiveTab(tab);
        } else if (tab === 'cart') {
          setIsCartOpen(true);
        }
        break;
      }
      case 'SEARCH': {
        if (action.payload) {
          setSearchQuery(action.payload);
          setActiveTab('home');
        }
        break;
      }
      case 'FILTER_CATEGORY': {
        if (action.payload) {
          const match = [
            'Fashion',
            'Electronics',
            'Computer Accessories',
            'Home & Kitchen',
            'Beauty',
            'Sports',
            'Footwear',
            'Accessories',
            'Books',
            'Grocery',
          ].find((c) => c.toLowerCase() === action.payload?.toLowerCase());
          if (match) {
            setSelectedCategory(match as ProductCategory);
            setActiveTab('home');
          }
        }
        break;
      }
      case 'FILTER_PRICE': {
        setActiveTab('home');
        break;
      }
      case 'SIMULATE_SURGE': {
        runInteractiveDemoScenario();
        break;
      }
      case 'CHANGE_LANGUAGE': {
        const langCode = action.payload as SupportedLanguage;
        if (['en', 'hi', 'te', 'ta', 'es', 'fr', 'de', 'ar', 'ja', 'bn', 'mr'].includes(langCode)) {
          setLanguage(langCode);
        }
        break;
      }
      default:
        break;
    }
  };

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        t,
        isVoiceAssistantOpen,
        setIsVoiceAssistantOpen,
        executeVoiceAction,
        activeTab,
        setActiveTab,
        selectedCategory,
        setSelectedCategory,
        searchQuery,
        setSearchQuery,
        selectedProductDetail,
        setSelectedProductDetail,
        isCartOpen,
        setIsCartOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
        firstTimeWelcomeOpen,
        setFirstTimeWelcomeOpen,
        currency,
        setCurrency,
        products,
        updateProductStock,
        replenishProductStock,
        cart,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        cartSubtotalINR,
        orders,
        createOrder,
        advanceOrderStatus,
        cancelOrder,
        startPicking,
        markPicked,
        startPacking,
        markPacked,
        passQualityCheck,
        failQualityCheck,
        dispatchOrder,
        deliverOrder,
        exceptions,
        resolveException,
        smartDecisions,
        addSmartDecision,
        markDecisionActionTaken,
        runInteractiveDemoScenario,
        reviews,
        addReview,
        notifications,
        markNotificationRead,
        clearNotifications,
        userProfile,
        updateUserProfile,
        toasts,
        addToast,
        removeToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
