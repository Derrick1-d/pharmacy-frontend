import api from './axios';

// Sales Summary
export const getSalesSummary = () => api.get('/reports/sales-summary');

// Top Drugs
export const getTopDrugs = (limit: number = 10) => 
  api.get(`/reports/top-drugs?limit=${limit}`);

// Low Stock Items
export const getLowStock = () => api.get('/reports/low-stock');

// Expiring Stock (within 30 days)
export const getExpiringStock = () => api.get('/reports/expiring-stock');

// Expired Drugs
export const getExpiredDrugs = () => api.get('/reports/expired-drugs');

// Daily Sales Report
export const getDailySales = (date: string) => 
  api.get(`/reports/daily-sales?date=${date}`);

// Monthly Sales Report
export const getMonthlySales = (month: number, year: number) => 
  api.get(`/reports/monthly-sales?month=${month}&year=${year}`);

// Inventory Summary
export const getInventorySummary = () => api.get('/reports/inventory-summary');

// Purchase Summary
export const getPurchaseSummary = () => api.get('/reports/purchase-summary');

// Sales by Payment Method
export const getSalesByPaymentMethod = () => api.get('/reports/sales-by-payment-method');

// Revenue Report
export const getRevenueReport = (
  period: 'day' | 'week' | 'month',
  startDate?: string,
  endDate?: string
) => {
  let url = `/reports/revenue?period=${period}`;
  if (startDate) url += `&startDate=${startDate}`;
  if (endDate) url += `&endDate=${endDate}`;
  return api.get(url);
};