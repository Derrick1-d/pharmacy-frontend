import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { Inventory } from './inventoryTypes';
import { 
  getInventory, 
  addStock, 
  updateStock as updateStockAPI,
  deleteStock as deleteStockAPI 
} from '../../api/inventory.api';

interface InventoryState {
  list: Inventory[];
  loading: boolean;
  error: string | null;
}

const initialState: InventoryState = {
  list: [],
  loading: false,
  error: null,
};

// Fetch inventory list
export const fetchInventory = createAsyncThunk(
  'inventory/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const res = await getInventory();
      // Ensure we return an array
      return Array.isArray(res.data) ? res.data : [];
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch inventory');
    }
  }
);

// Add stock
export const createStock = createAsyncThunk(
  'inventory/add',
  async (
    data: { 
      drugId: string; 
      batchCode: string;
      expiryDate: string; 
      quantity: number; 
      costPrice: number;
    },
    { rejectWithValue }
  ) => {
    try {
      const res = await addStock(data);
      return res.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to add stock');
    }
  }
);

// Update stock
export const updateStock = createAsyncThunk(
  'inventory/update',
  async (
    data: {
      id: string;
      expiryDate?: string;
      quantity?: number;
      costPrice?: number;
    },
    { rejectWithValue }
  ) => {
    try {
      const res = await updateStockAPI(data.id, data);
      return res.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update stock');
    }
  }
);

// Delete stock
export const deleteStock = createAsyncThunk(
  'inventory/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await deleteStockAPI(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete stock');
    }
  }
);

const inventorySlice = createSlice({
  name: 'inventory',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Inventory
      .addCase(fetchInventory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchInventory.fulfilled, (state, action) => {
        state.loading = false;
        state.list = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchInventory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Create Stock
      .addCase(createStock.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createStock.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          state.list.unshift(action.payload);
        }
      })
      .addCase(createStock.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Update Stock
      .addCase(updateStock.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateStock.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          const index = state.list.findIndex((item) => item.id === action.payload.id);
          if (index !== -1) {
            state.list[index] = action.payload;
          }
        }
      })
      .addCase(updateStock.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Delete Stock
      .addCase(deleteStock.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteStock.fulfilled, (state, action) => {
        state.loading = false;
        state.list = state.list.filter((item) => item.id !== action.payload);
      })
      .addCase(deleteStock.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError } = inventorySlice.actions;
export default inventorySlice.reducer;