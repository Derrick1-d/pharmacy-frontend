import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { Purchase } from './purchaseTypes';
import { getPurchases, addPurchase } from '../../api/purchases.api';

interface PurchaseState {
  list: Purchase[];
  loading: boolean;
}

const initialState: PurchaseState = {
  list: [],
  loading: false,
};

export const fetchPurchases = createAsyncThunk(
  'purchases/fetch',
  async () => {
    const res = await getPurchases();
    return res.data;
  }
);

export const createPurchase = createAsyncThunk(
  'purchases/create',
  async (data: {
    supplierId: string;
    items: {
      drugId: string;
      batchCode: string; 
      expiryDate: string;
      quantity: number;
      unitCost: number;
    }[];
  }) => {
    const res = await addPurchase(data);
    return res.data;
  }
);

const purchasesSlice = createSlice({
  name: 'purchases',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(fetchPurchases.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchPurchases.fulfilled, (state, action) => {
        state.loading = false;
        state.list = Array.isArray(action.payload)
          ? action.payload
          : [];
      })
      .addCase(fetchPurchases.rejected, (state) => {
        state.loading = false;
      })
      .addCase(createPurchase.pending, (state) => {
        state.loading = true;
      })
      .addCase(createPurchase.fulfilled, (state, action) => {
        state.loading = false;
        state.list.unshift(action.payload);
      })
      .addCase(createPurchase.rejected, (state) => {
        state.loading = false;
      });
  },
});

export default purchasesSlice.reducer;