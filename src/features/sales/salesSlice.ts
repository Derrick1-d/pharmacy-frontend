import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { Sale } from './salesTypes';
import { getSales, createSale } from '../../api/sales.api';

interface SalesState {
  list: Sale[];
  loading: boolean;
}

const initialState: SalesState = {
  list: [],
  loading: false,
};

export const fetchSales = createAsyncThunk(
  'sales/fetch',
  async () => {
    const res = await getSales();
    return res.data;
  },
);

export const addSale = createAsyncThunk(
  'sales/create',
  async (data: {
    items: any[];
    paymentMethod: string;
  }) => {
    const res = await createSale(data);
    return res.data;
  },
);

const salesSlice = createSlice({
  name: 'sales',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(fetchSales.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchSales.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(addSale.fulfilled, (state, action) => {
        state.list.unshift(action.payload);
      });
  },
});

export default salesSlice.reducer;
