

// ============================================
// SALES TYPES
// ============================================

export interface DailySalesReport {
  date: string;
  totalSales: number;
  totalRevenue: number;
  transactionCount: number;
  averageOrderValue: number;
  transactions?: Transaction[];
}

export interface MonthlySalesReport {
  month: number;
  year: number;
  totalSales: number;
  totalRevenue: number;
  transactionCount: number;
  averageOrderValue: number;
  dailyBreakdown?: DailyBreakdown[];
}

export interface DailyBreakdown {
  date: string;
  sales: number;
  revenue: number;
  transactions: number;
}

export interface SalesSummary {
  totalSales: number;
  totalRevenue: number;
  averageOrderValue: number;
  totalTransactions: number;
  growthRate?: number;
  comparisonPeriod?: string;
}

export interface SalesByPayment {
  paymentMethod: string;
  count: number;
  totalAmount: number;
  percentage: number;
}

export interface Transaction {
  id: string;
  date: string;
  amount: number;
  paymentMethod: string;
  items: number;
}

// ============================================
// INVENTORY TYPES
// ============================================

export interface InventorySummary {
  totalItems: number;
  totalValue: number;
  totalQuantity: number;
  categories: CategorySummary[];
  lowStockCount?: number;
  expiredCount?: number;
  expiringCount?: number;
}

export interface CategorySummary {
  id: string;
  name: string;
  itemCount: number;
  totalValue: number;
  totalQuantity: number;
}

export interface LowStockItem {
  id: string;
  name: string;
  genericName?: string;
  currentStock: number;
  minimumStock: number;
  reorderLevel: number;
  category?: string;
  supplier?: string;
  lastRestocked?: string;
  daysOutOfStock?: number;
}

export interface ExpiredDrug {
  id: string;
  name: string;
  genericName?: string;
  batchCode: string;
  expiryDate: string;
  quantity: number;
  costValue: number;
  category?: string;
  supplier?: string;
  daysExpired: number;
}

export interface ExpiringStock {
  id: string;
  name: string;
  genericName?: string;
  batchCode: string;
  expiryDate: string;
  daysUntilExpiry: number;
  quantity: number;
  costValue: number;
  category?: string;
  supplier?: string;
  urgency: 'critical' | 'warning' | 'info'; 
}

// ============================================
// PRODUCT TYPES
// ============================================

export interface TopDrug {
  id: string;
  name: string;
  genericName?: string;
  category?: string;
  unitsSold: number;
  revenue: number;
  transactionCount: number;
  averageSellingPrice: number;
  profitMargin?: number;
  rank: number;
}

// ============================================
// PURCHASE TYPES
// ============================================

export interface PurchaseSummary {
  totalPurchases: number;
  totalAmount: number;
  totalItems: number;
  averagePurchaseValue: number;
  suppliers?: SupplierSummary[];
  recentPurchases?: Purchase[];
}

export interface SupplierSummary {
  id: string;
  name: string;
  purchaseCount: number;
  totalAmount: number;
  averageDeliveryTime?: number;
}

export interface Purchase {
  id: string;
  date: string;
  supplier: string;
  amount: number;
  items: number;
  status: 'pending' | 'completed' | 'cancelled';
}

// ============================================
// REVENUE TYPES
// ============================================

export interface RevenueReport {
  period: 'day' | 'week' | 'month';
  startDate: string;
  endDate: string;
  totalRevenue: number;
  totalCost?: number;
  profit?: number;
  profitMargin?: number;
  data: RevenueDataPoint[];
  comparison?: RevenueComparison;
}

export interface RevenueDataPoint {
  date: string;
  revenue: number;
  cost?: number;
  profit?: number;
  transactions?: number;
}

export interface RevenueComparison {
  previousPeriodRevenue: number;
  growthRate: number;
  growthAmount: number;
}

// ============================================
// COMBINED/DASHBOARD TYPES
// ============================================

export interface DashboardData {
  inventory: InventorySummary;
  sales: SalesSummary;
  topDrugs: TopDrug[];
  alerts: InventoryAlerts;
}

export interface InventoryAlerts {
  lowStock: LowStockItem[];
  expired: ExpiredDrug[];
  expiring: ExpiringStock[];
  totalAlerts: number;
}

export interface SalesAnalytics {
  summary: SalesSummary;
  paymentMethods: SalesByPayment[];
  topProducts: TopDrug[];
}

// ============================================
// API RESPONSE WRAPPER
// ============================================

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
  timestamp?: string;
}

// ============================================
// FILTER/QUERY TYPES
// ============================================

export interface DateRangeFilter {
  startDate: string;
  endDate: string;
}

export interface RevenueReportParams {
  period: 'day' | 'week' | 'month';
  startDate?: string;
  endDate?: string;
}

export interface MonthlySalesParams {
  month: number;
  year: number;
}

// ============================================
// EXPORT ALL TYPES
// ============================================

export type ReportType =
  | 'daily-sales'
  | 'monthly-sales'
  | 'inventory'
  | 'low-stock'
  | 'expired-drugs'
  | 'purchases'
  | 'sales-summary'
  | 'top-drugs'
  | 'expiring'
  | 'sales-by-payment'
  | 'revenue';