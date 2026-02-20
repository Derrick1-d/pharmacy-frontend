import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { Drug } from './drugTypes';
import {
  getDrugs,
  createDrug,
  deleteDrug,
  updateDrug as updateDrugApi,
} from '../../api/drugs.api';

interface DrugsState {
  list: Drug[];
  loading: boolean;
}

const initialState: DrugsState = {
  list: [],
  loading: false,
};

// ================= FETCH =================
export const fetchDrugs = createAsyncThunk(
  'drugs/fetch',
  async () => {
    const res = await getDrugs();
    return Array.isArray(res.data) ? res.data : [];
  }
);

// ================= ADD =================
export const addDrug = createAsyncThunk(
  'drugs/add',
  async (data: {
    name: string;
    dosageForm: string;
    strength: string;
    sellingPrice: number;
    reorderLevel: number;
  }) => {
    const res = await createDrug(data);
    return res.data;
  }
);

// ================= UPDATE =================
export const updateDrug = createAsyncThunk(
  'drugs/update',
  async (
    data: {
      id: string;
      name: string;
      dosageForm: string;
      strength: string;
      sellingPrice: number;
      reorderLevel: number;
    }
  ) => {
    const res = await updateDrugApi(data.id, data);
    return res.data;
  }
);

// ================= DELETE =================
export const removeDrug = createAsyncThunk(
  'drugs/remove',
  async (id: string) => {
    await deleteDrug(id);
    return id;
  }
);

const drugsSlice = createSlice({
  name: 'drugs',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(fetchDrugs.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchDrugs.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })

      .addCase(addDrug.fulfilled, (state, action) => {
        state.list.unshift(action.payload);
      })

      .addCase(updateDrug.fulfilled, (state, action) => {
        const index = state.list.findIndex(
          (drug) => drug.id === action.payload.id
        );

        if (index !== -1) {
          state.list[index] = action.payload;
        }
      })

      .addCase(removeDrug.fulfilled, (state, action) => {
        state.list = state.list.filter(
          (drug) => drug.id !== action.payload
        );
      });
  },
});

export default drugsSlice.reducer;
