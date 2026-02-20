import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { Supplier } from './supplierTypes';
// import { updateSuppliers } from '../../api/suppliers.api';
import {
  getSuppliers,
  createSupplier,
  deleteSupplier,
  updateSupplier as updateSuppliersApi,
} from '../../api/suppliers.api';

interface SuppliersState {
  list: Supplier[];
  loading: boolean;
}

const initialState: SuppliersState = {
  list: [],
  loading: false,
};

export const fetchSuppliers = createAsyncThunk(
  'suppliers/fetch',
  async () => {
    const res = await getSuppliers();
    return res.data;
  },
);

export const addSupplier = createAsyncThunk(
  'suppliers/add',
  async (data: {
    name: string;
    phone: string;
    email?: string;
    address?: string;
  }) => {
    const res = await createSupplier(data);
    return res.data;
  },
);

export const updateSupplier = createAsyncThunk(
  'drugs/update',
  async (
    data: {
      id: string;
      name: string;
      phone: string;
      email: string;
      address:string;
    
    }
  ) => {
    const res = await updateSuppliersApi(data.id, data);
    return res.data;
  }
);

export const removeSupplier = createAsyncThunk(
  'suppliers/remove',
  async (id: string) => {
    await deleteSupplier(id);
    return id;
  },
);

const suppliersSlice = createSlice({
  name: 'suppliers',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(fetchSuppliers.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchSuppliers.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(addSupplier.fulfilled, (state, action) => {
        state.list.unshift(action.payload);
      })
      .addCase(removeSupplier.fulfilled, (state, action) => {
        state.list = state.list.filter(
          (supplier) => supplier.id !== action.payload,
        );
      });
  },
});

export default suppliersSlice.reducer;
