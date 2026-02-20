import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { Alert } from './alertTypes';
import { getAlerts } from '../../api/alerts.api';

interface AlertsState {
  list: Alert[];
  unreadCount: number;
  loading: boolean;
}

const initialState: AlertsState = {
  list: [],
  unreadCount: 0,
  loading: false,
};

export const fetchAlerts = createAsyncThunk(
  'alerts/fetch',
  async () => {
    const res = await getAlerts();
    return res.data;
  },
);

const alertsSlice = createSlice({
  name: 'alerts',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(fetchAlerts.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAlerts.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
        state.unreadCount = action.payload.length;
      });
  },
});

export default alertsSlice.reducer;
