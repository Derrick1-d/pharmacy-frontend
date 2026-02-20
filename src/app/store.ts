import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import dashboardReducer from '../features/dashboard/dashboardSlice';
import drugsReducer from '../features/drugs/drugsSlice';
import inventoryReducer from '../features/inventory/inventorySlice';
import suppliersReducer from '../features/suppliers/suppliersSlice';
import purchaseReducer from '../features/purchases/purchasesSlice';
import salesReducer from '../features/sales/salesSlice';
import reportsReducer from '../features/reports/reportsSlice';
import alertsReducer from '../features/alerts/alertsSlice';
import { loadState, saveState } from './localStorage';

// Load persisted state from localStorage
const persistedState = loadState();

export const store = configureStore({
  reducer: {
    auth: authReducer,
    dashboard: dashboardReducer,
    drugs: drugsReducer,
    inventory: inventoryReducer,
    suppliers: suppliersReducer,
    purchase: purchaseReducer,
    sales: salesReducer,
    reports: reportsReducer,
    alert: alertsReducer,
  },
  preloadedState: persistedState,
});

// Export types FIRST before using them
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Throttle function to limit how often we save to localStorage
let saveTimeout: NodeJS.Timeout;
const throttledSave = (state: RootState) => {
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    saveState({
      // Persist these slices
      drugs: state.drugs,
      suppliers: state.suppliers,
      inventory: state.inventory,
      sales: state.sales,
      purchase: state.purchase,
      reports: state.reports,
      alert: state.alert,
      // dashboard: state.dashboard, // Optional - comment out if you want fresh dashboard data
      // DO NOT persist auth for security reasons
      // auth: state.auth, // Keep this commented
    });
  }, 1000); // Save at most once per second
};

// Subscribe to store changes and save to localStorage
store.subscribe(() => {
  throttledSave(store.getState());
});