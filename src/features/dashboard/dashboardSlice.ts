import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type {
  SalesSummary,
  TopDrug,
  LowStockItem,
  ExpiringStock,
  ExpiredDrug,
  SalesByPayment,
  RevenueReport,
} from './reportsTypes';
import {
  getSalesSummary,
  getTopDrugs,
  getLowStock,
  getExpiringStock,
  getExpiredDrugs,
  getDailySales,
  getMonthlySales,
  getInventorySummary,
  getPurchaseSummary,
  getSalesByPaymentMethod,
  getRevenueReport,
} from '../../api/reports.api';

interface ReportsState {
  salesSummary: SalesSummary | null;
  topDrugs: TopDrug[];
  lowStock: LowStockItem[];
  expiringStock: ExpiringStock[];
  expiredDrugs: ExpiredDrug[];
  dailySales: any[];
  monthlySales: any[];
  inventorySummary: any[];
  purchaseSummary: any[];
  salesByPaymentMethod: SalesByPayment[];
  revenueReport: RevenueReport | null;
  loading: boolean;
  error: string | null;
}

const initialState: ReportsState = {
  salesSummary: null,
  topDrugs: [],
  lowStock: [],
  expiringStock: [],
  expiredDrugs: [],
  dailySales: [],
  monthlySales: [],
  inventorySummary: [],
  purchaseSummary: [],
  salesByPaymentMethod: [],
  revenueReport: null,
  loading: false,
  error: null,
};

// Fetch all main reports at once
export const fetchReports = createAsyncThunk(
  'reports/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const [
        salesSummary,
        topDrugsResponse,
        lowStockResponse,
        expiringStockResponse,
      ] = await Promise.all([
        getSalesSummary(),
        getTopDrugs(10),
        getLowStock(),
        getExpiringStock(),
      ]);

      // Transform top drugs data
      const topDrugs = topDrugsResponse.data.map((item: any, index: number) => ({
        id: item.drugId,
        name: item.drugName,
        genericName: item.genericName || '',
        unitsSold: Number(item.totalSold || 0),
        revenue: Number(item.totalRevenue || 0),
        transactionCount: 0,
        averageSellingPrice: 0,
        rank: index + 1,
      }));

      // Transform low stock data
      const lowStock = Array.isArray(lowStockResponse.data) 
        ? lowStockResponse.data.map((item: any, index: number) => ({
            id: item.id || `low-stock-${index}`,
            name: item.drug || item.name,
            currentStock: Number(item.totalQty || item.currentStock || 0),
            minimumStock: Number(item.reorderLevel || item.minimumStock || 0),
            reorderLevel: Number(item.reorderLevel || 0),
          }))
        : [];

      // Transform expiring stock data
      const expiringStock = Array.isArray(expiringStockResponse.data)
        ? expiringStockResponse.data.map((item: any) => {
            const expiryDate = new Date(item.expiryDate);
            const today = new Date();
            const daysUntilExpiry = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
            
            let urgency: 'critical' | 'warning' | 'info' = 'info';
            if (daysUntilExpiry <= 7) urgency = 'critical';
            else if (daysUntilExpiry <= 14) urgency = 'warning';

            return {
              id: item.id,
              name: item.drug?.name || 'Unknown',
              genericName: item.drug?.genericName || '',
              batchCode: item.batchCode || '',
              expiryDate: item.expiryDate,
              daysUntilExpiry,
              quantity: Number(item.quantity || 0),
              costValue: Number(item.costPrice || 0) * Number(item.quantity || 0),
              urgency,
            };
          })
        : [];

      return {
        salesSummary: salesSummary.data,
        topDrugs,
        lowStock,
        expiringStock,
      };
    } catch (error: any) {
      console.error('Fetch reports error:', error);
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch reports');
    }
  }
);



// Individual thunks
export const fetchSalesSummary = createAsyncThunk(
  'reports/fetchSalesSummary',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getSalesSummary();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch sales summary');
    }
  }
);

// Also update the individual fetchTopDrugs thunk
export const fetchTopDrugs = createAsyncThunk(
  'reports/fetchTopDrugs',
  async (limit: number = 10, { rejectWithValue }) => {
    try {
      const response = await getTopDrugs(limit);
      
      // Transform backend data to match frontend types
      return response.data.map((item: any, index: number) => ({
        id: item.drugId,
        name: item.drugName,
        genericName: item.genericName || '',
        unitsSold: Number(item.totalSold || 0),
        revenue: Number(item.totalRevenue || 0),
        transactionCount: 0,
        averageSellingPrice: 0,
        rank: index + 1,
      }));
    } catch (error: any) {
      console.error('Fetch top drugs error:', error);
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch top drugs');
    }
  }
);
export const fetchLowStock = createAsyncThunk(
  'reports/fetchLowStock',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getLowStock();
      
      if (!Array.isArray(response.data)) {
        return [];
      }

      // Transform backend data to match frontend types
      return response.data.map((item: any, index: number) => ({
        id: item.id || `low-stock-${index}`,
        name: item.drug || item.name,
        currentStock: Number(item.totalQty || item.currentStock || 0),
        minimumStock: Number(item.reorderLevel || item.minimumStock || 0),
        reorderLevel: Number(item.reorderLevel || 0),
      }));
    } catch (error: any) {
      console.error('Fetch low stock error:', error);
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch low stock');
    }
  }
);

export const fetchExpiringStock = createAsyncThunk(
  'reports/fetchExpiringStock',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getExpiringStock();
      
      if (!Array.isArray(response.data)) {
        return [];
      }

      // Transform backend data to match frontend types
      return response.data.map((item: any) => {
        const expiryDate = new Date(item.expiryDate);
        const today = new Date();
        const daysUntilExpiry = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        
        let urgency: 'critical' | 'warning' | 'info' = 'info';
        if (daysUntilExpiry <= 7) urgency = 'critical';
        else if (daysUntilExpiry <= 14) urgency = 'warning';

        return {
          id: item.id,
          name: item.drug?.name || 'Unknown',
          genericName: item.drug?.genericName || '',
          batchCode: item.batchCode || '',
          expiryDate: item.expiryDate,
          daysUntilExpiry,
          quantity: Number(item.quantity || 0),
          costValue: Number(item.costPrice || 0) * Number(item.quantity || 0),
          urgency,
        };
      });
    } catch (error: any) {
      console.error('Fetch expiring stock error:', error);
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch expiring stock');
    }
  }
);

export const fetchExpiredDrugs = createAsyncThunk(
  'reports/fetchExpiredDrugs',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getExpiredDrugs();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch expired drugs');
    }
  }
);

export const fetchDailySales = createAsyncThunk(
  'reports/fetchDailySales',
  async (date: string, { rejectWithValue }) => {
    try {
      const response = await getDailySales(date);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch daily sales');
    }
  }
);

export const fetchMonthlySales = createAsyncThunk(
  'reports/fetchMonthlySales',
  async ({ month, year }: { month: number; year: number }, { rejectWithValue }) => {
    try {
      const response = await getMonthlySales(month, year);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch monthly sales');
    }
  }
);

export const fetchInventorySummary = createAsyncThunk(
  'reports/fetchInventorySummary',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getInventorySummary();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch inventory summary');
    }
  }
);

export const fetchPurchaseSummary = createAsyncThunk(
  'reports/fetchPurchaseSummary',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getPurchaseSummary();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch purchase summary');
    }
  }
);

export const fetchSalesByPaymentMethod = createAsyncThunk(
  'reports/fetchSalesByPaymentMethod',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getSalesByPaymentMethod();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch sales by payment method');
    }
  }
);

export const fetchRevenueReport = createAsyncThunk(
  'reports/fetchRevenueReport',
  async (
    { period, startDate, endDate }: { period: 'day' | 'week' | 'month'; startDate?: string; endDate?: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await getRevenueReport(period, startDate, endDate);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch revenue report');
    }
  }
);

const reportsSlice = createSlice({
  name: 'reports',
  initialState,
  reducers: {
    clearReports: (state) => {
      state.salesSummary = null;
      state.topDrugs = [];
      state.lowStock = [];
      state.expiringStock = [];
      state.expiredDrugs = [];
      state.dailySales = [];
      state.monthlySales = [];
      state.inventorySummary = [];
      state.purchaseSummary = [];
      state.salesByPaymentMethod = [];
      state.revenueReport = null;
      state.error = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers(builder) {
    builder
      // Fetch all reports
      .addCase(fetchReports.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReports.fulfilled, (state, action) => {
        state.loading = false;
        state.salesSummary = action.payload.salesSummary;
        state.topDrugs = action.payload.topDrugs;
        state.lowStock = action.payload.lowStock;
        state.expiringStock = action.payload.expiringStock;
      })
      .addCase(fetchReports.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Fetch sales summary
      .addCase(fetchSalesSummary.fulfilled, (state, action) => {
        state.salesSummary = action.payload;
      })

      // Fetch top drugs
      .addCase(fetchTopDrugs.fulfilled, (state, action) => {
        state.topDrugs = action.payload;
      })

      // Fetch low stock
      .addCase(fetchLowStock.fulfilled, (state, action) => {
        state.lowStock = action.payload;
      })

      // Fetch expiring stock
      .addCase(fetchExpiringStock.fulfilled, (state, action) => {
        state.expiringStock = action.payload;
      })

      // Fetch expired drugs
      .addCase(fetchExpiredDrugs.fulfilled, (state, action) => {
        state.expiredDrugs = action.payload;
      })

      // Fetch daily sales
      .addCase(fetchDailySales.fulfilled, (state, action) => {
        state.dailySales = action.payload;
      })

      // Fetch monthly sales
      .addCase(fetchMonthlySales.fulfilled, (state, action) => {
        state.monthlySales = action.payload;
      })

      // Fetch inventory summary
      .addCase(fetchInventorySummary.fulfilled, (state, action) => {
        state.inventorySummary = action.payload;
      })

      // Fetch purchase summary
      .addCase(fetchPurchaseSummary.fulfilled, (state, action) => {
        state.purchaseSummary = action.payload;
      })

      // Fetch sales by payment method
      .addCase(fetchSalesByPaymentMethod.fulfilled, (state, action) => {
        state.salesByPaymentMethod = action.payload;
      })

      // Fetch revenue report
      .addCase(fetchRevenueReport.fulfilled, (state, action) => {
        state.revenueReport = action.payload;
      });
  },
});

export const { clearReports, clearError } = reportsSlice.actions;

// Selectors
export const selectSalesSummary = (state: { reports: ReportsState }) => 
  state.reports.salesSummary;

export const selectTopDrugs = (state: { reports: ReportsState }) => 
  state.reports.topDrugs;

export const selectLowStock = (state: { reports: ReportsState }) => 
  state.reports.lowStock;

export const selectExpiringStock = (state: { reports: ReportsState }) => 
  state.reports.expiringStock;

export const selectExpiredDrugs = (state: { reports: ReportsState }) => 
  state.reports.expiredDrugs;

export const selectReportsLoading = (state: { reports: ReportsState }) => 
  state.reports.loading;

export const selectReportsError = (state: { reports: ReportsState }) => 
  state.reports.error;

// Computed selectors
export const selectHasLowStock = (state: { reports: ReportsState }) => 
  state.reports.lowStock.length > 0;

export const selectHasExpiringStock = (state: { reports: ReportsState }) => 
  state.reports.expiringStock.length > 0;

export const selectTotalAlerts = (state: { reports: ReportsState }) => 
  state.reports.lowStock.length + state.reports.expiringStock.length;

export const selectTopDrugsByRevenue = (state: { reports: ReportsState }) => 
  [...state.reports.topDrugs].sort((a, b) => (b.revenue || 0) - (a.revenue || 0)).slice(0, 10);

export const selectTopDrugsByUnits = (state: { reports: ReportsState }) => 
  [...state.reports.topDrugs].sort((a, b) => b.unitsSold - a.unitsSold).slice(0, 10);

export const selectCriticalExpiringStock = (state: { reports: ReportsState }) => 
  state.reports.expiringStock.filter(item => item.urgency === 'critical');

export default reportsSlice.reducer;