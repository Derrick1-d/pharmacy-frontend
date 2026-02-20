import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { fetchReports } from '../features/reports/reportsSlice';
import { FiTrendingUp, FiCalendar } from 'react-icons/fi';
import ReportsStatsCards from './reports/ReportsStatsCards.tsx';
import SalesChart from './reports/SalesChart';
import RecentActivityTables from './reports/RecentActivityTables';
import InventoryAlertsTables from './reports/InventoryAlertsTables';
import TopPerformers from './reports/TopPerformers';

export default function Reports() {
  const dispatch = useAppDispatch();
  const [timeRange, setTimeRange] = useState<'day' | 'month' | 'year'>('month');

  useEffect(() => {
    dispatch(fetchReports());
  }, [dispatch]);

  return (
    <div>
      {/* Header Card */}
      <div className=" mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-purple-100 p-2 rounded-lg">
              <FiTrendingUp className="text-xl text-purple-600" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Reports & Analytics</h1>
              <p className="text-xs text-gray-500">Comprehensive business insights</p>
            </div>
          </div>

          {/* Time Range Selector */}
          <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setTimeRange('day')}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                timeRange === 'day'
                  ? 'bg-white text-purple-600 font-semibold shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <FiCalendar className="inline mr-1" />
              Day
            </button>
            <button
              onClick={() => setTimeRange('month')}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                timeRange === 'month'
                  ? 'bg-white text-purple-600 font-semibold shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Month
            </button>
            <button
              onClick={() => setTimeRange('year')}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                timeRange === 'year'
                  ? 'bg-white text-purple-600 font-semibold shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Year
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <ReportsStatsCards timeRange={timeRange} />

      {/* Sales Chart */}
      <SalesChart timeRange={timeRange} />

      {/* Top Performers */}
      <TopPerformers />

      {/* Recent Activity Tables */}
      <RecentActivityTables />

      {/* Inventory Alerts Tables */}
      <InventoryAlertsTables />
    </div>
  );
}