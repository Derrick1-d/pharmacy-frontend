import { useAppSelector } from '../../app/hooks';
import { FiDollarSign, FiShoppingCart, FiTrendingUp, FiAlertTriangle } from 'react-icons/fi';

interface ReportsStatsCardsProps {
  timeRange: 'day' | 'month' | 'year';
}

export default function ReportsStatsCards({ timeRange }: ReportsStatsCardsProps) {
  const salesSummary = useAppSelector((state) => state.reports?.salesSummary);
  const lowStock = useAppSelector((state) => state.reports?.lowStock || []);
  const expiringStock = useAppSelector((state) => state.reports?.expiringStock || []);
  
  const totalAlerts = lowStock.length + expiringStock.length;

  const getTimeRangeLabel = () => {
    switch (timeRange) {
      case 'day': return 'Today';
      case 'month': return 'This Month';
      case 'year': return 'This Year';
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
      {/* Total Revenue */}
      <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-md p-3 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-green-100">Total Revenue</p>
            <p className="text-2xl font-bold mt-0.5">
              ${(salesSummary?.totalRevenue || 0).toLocaleString()}
            </p>
            <p className="text-xs text-green-100 mt-1">{getTimeRangeLabel()}</p>
          </div>
          <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
            <FiDollarSign className="text-2xl" />
          </div>
        </div>
      </div>

      {/* Total Sales */}
      <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-md p-3 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-blue-100">Items Sold</p>
            <p className="text-2xl font-bold mt-0.5">
              {(salesSummary?.totalSales || 0).toLocaleString()}
            </p>
            <p className="text-xs text-blue-100 mt-1">{salesSummary?.totalTransactions || 0} transactions</p>
          </div>
          <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
            <FiShoppingCart className="text-2xl" />
          </div>
        </div>
      </div>

      {/* Average Order Value */}
      <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow-md p-3 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-purple-100">Avg Order Value</p>
            <p className="text-2xl font-bold mt-0.5">
              ${(salesSummary?.averageOrderValue || 0).toFixed(2)}
            </p>
            <p className="text-xs text-purple-100 mt-1">Per transaction</p>
          </div>
          <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
            <FiTrendingUp className="text-2xl" />
          </div>
        </div>
      </div>

      {/* Alerts */}
      <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md p-3 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-orange-100">Active Alerts</p>
            <p className="text-2xl font-bold mt-0.5">{totalAlerts}</p>
            <p className="text-xs text-orange-100 mt-1">Requires attention</p>
          </div>
          <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
            <FiAlertTriangle className="text-2xl" />
          </div>
        </div>
      </div>
    </div>
  );
}