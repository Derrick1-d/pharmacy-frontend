import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { fetchReports } from '../features/reports/reportsSlice';
import { FiTrendingUp, FiDollarSign, FiShoppingCart, FiPackage, FiUsers, FiRefreshCw, FiArrowUp, FiBarChart2 } from 'react-icons/fi';

export default function Dashboard() {
  const dispatch = useAppDispatch();
  const salesSummary = useAppSelector((state) => state.reports?.salesSummary);
  const lowStock = useAppSelector((state) => state.reports?.lowStock || []);
  const expiringStock = useAppSelector((state) => state.reports?.expiringStock || []);
  const topDrugs = useAppSelector((state) => state.reports?.topDrugs || []);
  const inventory = useAppSelector((state) => state.inventory?.list || []);
  const sales = useAppSelector((state) => state.sales?.list || []);
  const loading = useAppSelector((state) => state.reports?.loading);

  useEffect(() => {
    dispatch(fetchReports());

      console.log('Top Drugs from Redux:', topDrugs);
  }, [dispatch]);

  const totalAlerts = lowStock.length + expiringStock.length;
  const totalInventoryItems = inventory.reduce((sum, item) => sum + (item.quantity || 0), 0);

  // Get last 7 days of sales for graph
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    return date;
  });

  const dailySales = last7Days.map((date) => {
    const dateStr = date.toISOString().split('T')[0];
    const daySales = sales.filter((sale) => {
      const saleDate = new Date(sale.saleDate).toISOString().split('T')[0];
      return saleDate === dateStr;
    });
    const total = daySales.reduce((sum, sale) => sum + Number(sale.totalAmount), 0);
    return {
      date,
      total,
      count: daySales.length,
      day: date.toLocaleDateString('en-US', { weekday: 'short' }),
      label: date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
    };
  });

  const maxSale = Math.max(...dailySales.map((d) => d.total), 1);
  const maxCount = Math.max(...dailySales.map((d) => d.count), 1);

  // Calculate totals
  const totalProductsSold = salesSummary?.totalSales || 0;
  const totalRevenue = salesSummary?.totalRevenue || 0;
  const totalTransactions = salesSummary?.totalTransactions || 0;
  const totalProducts = topDrugs.reduce((sum, d) => sum + d.unitsSold, 0);

  // Top 3 drugs for circular chart
  const top3Drugs = topDrugs.slice(0, 3);
  const totalTop3Sales = top3Drugs.reduce((sum, d) => sum + d.unitsSold, 0);

  return (
    <div className="p-4 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-gray-500 text-sm">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </p>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        </div>
        <button
          onClick={() => dispatch(fetchReports())}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors text-sm shadow-sm"
        >
          <FiRefreshCw className={`text-lg ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Top Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Total Sales - Purple Card */}
        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-5 text-white shadow-lg relative overflow-hidden">
          <div className="absolute top-3 right-3">
            <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold">
              {new Date().toLocaleDateString('en-US', { month: 'short' })}
            </span>
          </div>
          <div className="flex items-center gap-2 mb-2">
            <div className="bg-white/20 p-2 rounded-lg">
              <FiDollarSign className="text-xl" />
            </div>
            <p className="text-sm opacity-90">Total Sales</p>
          </div>
          <p className="text-3xl font-bold mb-1">${totalRevenue.toLocaleString()}</p>
          <div className="flex items-center gap-1 text-xs">
            <FiArrowUp className="text-green-300" />
            <span className="text-green-300 font-semibold">8.56%</span>
            <span className="opacity-75">vs last month</span>
          </div>
        </div>

        {/* Total Orders - White Card */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 relative">
          <div className="absolute top-3 right-3">
            <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
              +24.36%
            </span>
          </div>
          <div className="flex items-center gap-2 mb-2">
            <div className="bg-gray-100 p-2 rounded-lg">
              <FiShoppingCart className="text-xl text-gray-600" />
            </div>
            <p className="text-sm text-gray-600">Total Orders</p>
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-1">
            {totalTransactions.toLocaleString()}
          </p>
          <p className="text-xs text-gray-500">
            +{(totalTransactions * 0.24).toFixed(0)} vs last month
          </p>
        </div>

        {/* Inventory - White Card */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 relative">
          <div className="absolute top-3 right-3">
            <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-semibold">
              Stock
            </span>
          </div>
          <div className="flex items-center gap-2 mb-2">
            <div className="bg-gray-100 p-2 rounded-lg">
              <FiPackage className="text-xl text-gray-600" />
            </div>
            <p className="text-sm text-gray-600">Total Inventory</p>
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-1">
            {totalInventoryItems.toLocaleString()}
          </p>
          <p className="text-xs text-gray-500">
            {inventory.length} unique items
          </p>
        </div>

        {/* Total Products - White Card */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 relative">
          <div className="absolute top-3 right-3">
            <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
              +24.36%
            </span>
          </div>
          <div className="flex items-center gap-2 mb-2">
            <div className="bg-gray-100 p-2 rounded-lg">
              <FiTrendingUp className="text-xl text-gray-600" />
            </div>
            <p className="text-sm text-gray-600">Total Sold Products</p>
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-1">
            {totalProductsSold.toLocaleString()}
          </p>
          <p className="text-xs text-gray-500">
            +{(totalProductsSold * 0.24).toFixed(0)} Products this month
          </p>
        </div>
      </div>

      {/* Middle Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Customer Habits - Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-gray-900">Sales Trend</h3>
              <p className="text-sm text-gray-500">Track your sales over time</p>
            </div>
            <select className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white">
              <option>Last 7 days</option>
              <option>This month</option>
              <option>This year</option>
            </select>
          </div>

          {/* Legend */}
          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-indigo-500 rounded-full"></div>
              <span className="text-xs text-gray-600">Daily Sales</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
              <span className="text-xs text-gray-600">Transactions</span>
            </div>
          </div>

          {/* Product Count Badge */}
          {sales.length > 0 && (
            <div className="flex justify-center mb-4">
              <div className="bg-gray-900 text-white px-4 py-2 rounded-full text-sm font-semibold shadow-lg inline-block">
                <span className="block">${dailySales.reduce((sum, d) => sum + d.total, 0).toFixed(2)}</span>
                <span className="block text-xs text-gray-400">{sales.length} Total Sales</span>
              </div>
            </div>
          )}

          {/* Bar Chart */}
          {sales.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <FiBarChart2 className="text-5xl mx-auto mb-3 opacity-50" />
              <p className="text-sm">No sales data available yet</p>
            </div>
          ) : (
            <>
              <div className="flex items-end justify-between gap-3 h-56">
                {dailySales.map((day, index) => (
                  <div key={index} className="flex-1 flex flex-col items-center justify-end">
                    <div className="w-full flex flex-col items-center gap-2">
                      {/* Transaction Count Bar (Gray) */}
                      <div
                        className="w-full bg-gray-200 rounded-full"
                        style={{ 
                          height: `${Math.max((day.count / maxCount) * 140, 10)}px`,
                        }}
                      ></div>
                      
                      {/* Sales Amount Bar (Blue) */}
                      <div
                        className="w-full bg-indigo-500 rounded-full hover:bg-indigo-600 transition-colors cursor-pointer relative group"
                        style={{ 
                          height: `${Math.max((day.total / maxSale) * 120, 10)}px`,
                        }}
                      >
                        {/* Tooltip */}
                        <div className="absolute -top-20 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-3 py-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none">
                          <p className="font-semibold">{day.label}</p>
                          <p className="text-green-300">${day.total.toFixed(2)}</p>
                          <p className="text-gray-300">{day.count} sale{day.count !== 1 ? 's' : ''}</p>
                        </div>
                      </div>
                      
                      <p className="text-xs text-gray-500 font-medium mt-2">{day.day}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Stats Below Chart */}
              <div className="grid grid-cols-3 gap-4 mt-6 pt-4 border-t">
                <div>
                  <p className="text-2xl font-bold text-gray-900">{dailySales[6]?.count || 0}</p>
                  <p className="text-xs text-gray-500">Today's Sales</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {dailySales.reduce((sum, d) => sum + d.count, 0)}
                  </p>
                  <p className="text-xs text-gray-500">Total (7d)</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    ${(dailySales.reduce((sum, d) => sum + d.total, 0) / 7).toFixed(0)}
                  </p>
                  <p className="text-xs text-gray-500">Avg/Day</p>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Product Statistic - Circular Chart */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-gray-900">Top Products</h3>
              <p className="text-sm text-gray-500">Best selling drugs</p>
            </div>
            <select className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white">
              <option>All time</option>
              <option>This month</option>
              <option>This week</option>
            </select>
          </div>

          {topDrugs.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <p className="text-sm">No sales data yet</p>
            </div>
          ) : (
            <>
              {/* Circular Progress */}
              <div className="flex items-center justify-center mb-6 relative">
                <svg className="transform -rotate-90" width="200" height="200">
                  {/* Background circles */}
                  <circle cx="100" cy="100" r="80" fill="none" stroke="#e5e7eb" strokeWidth="20" />
                  <circle cx="100" cy="100" r="60" fill="none" stroke="#e5e7eb" strokeWidth="20" />
                  <circle cx="100" cy="100" r="40" fill="none" stroke="#e5e7eb" strokeWidth="20" />
                  
                  {/* Progress circles - Blue (Drug 1) */}
                  {top3Drugs[0] && (
                    <circle 
                      cx="100" cy="100" r="80" 
                      fill="none" 
                      stroke="#6366f1" 
                      strokeWidth="20" 
                      strokeDasharray={`${2 * Math.PI * 80}`}
                      strokeDashoffset={`${2 * Math.PI * 80 * (1 - (top3Drugs[0].unitsSold / totalTop3Sales))}`}
                      strokeLinecap="round"
                    />
                  )}
                  
                  {/* Progress circles - Purple (Drug 2) */}
                  {top3Drugs[1] && (
                    <circle 
                      cx="100" cy="100" r="60" 
                      fill="none" 
                      stroke="#8b5cf6" 
                      strokeWidth="20" 
                      strokeDasharray={`${2 * Math.PI * 60}`}
                      strokeDashoffset={`${2 * Math.PI * 60 * (1 - (top3Drugs[1].unitsSold / totalTop3Sales))}`}
                      strokeLinecap="round"
                    />
                  )}
                  
                  {/* Progress circles - Red (Drug 3) */}
                  {top3Drugs[2] && (
                    <circle 
                      cx="100" cy="100" r="40" 
                      fill="none" 
                      stroke="#ef4444" 
                      strokeWidth="20" 
                      strokeDasharray={`${2 * Math.PI * 40}`}
                      strokeDashoffset={`${2 * Math.PI * 40 * (1 - (top3Drugs[2].unitsSold / totalTop3Sales))}`}
                      strokeLinecap="round"
                    />
                  )}
                </svg>
                
                {/* Center Text */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <p className="text-3xl font-bold text-gray-900">{totalProductsSold.toLocaleString()}</p>
                  <p className="text-xs text-gray-500">Products sold</p>
                </div>
              </div>

              {/* Drug List */}
              <div className="space-y-3">
                {top3Drugs.map((drug, index) => {
                  const percentage = totalTop3Sales > 0 ? ((drug.unitsSold / totalTop3Sales) * 100).toFixed(0) : 0;
                  return (
                    <div key={drug.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                          index === 0 ? 'bg-indigo-500' : index === 1 ? 'bg-purple-500' : 'bg-red-500'
                        }`}></div>
                        <span className="text-sm text-gray-700 truncate">{drug.name}</span>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <span className="text-sm font-semibold text-gray-900">
                          {drug.unitsSold.toLocaleString()}
                        </span>
                        <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded text-xs font-semibold flex items-center gap-1">
                          <FiArrowUp className="text-xs" />
                          {percentage}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Bottom Section - Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Low Stock */}
        {lowStock.length > 0 && (
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Low Stock Alerts</h3>
                <p className="text-sm text-gray-500">Items running low</p>
              </div>
              <span className="bg-orange-500 text-white text-xs px-3 py-1 rounded-full font-bold">
                {lowStock.length}
              </span>
            </div>
            <div className="space-y-2">
              {lowStock.slice(0, 5).map((item) => (
                <div key={item.id} className="flex items-center justify-between p-2 bg-orange-50 rounded-lg">
                  <div>
                    <p className="font-medium text-sm text-gray-900">{item.name}</p>
                    <p className="text-xs text-gray-500">
                      Stock: <span className="text-orange-600 font-semibold">{item.currentStock}</span> / Min: {item.minimumStock}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Expiring Soon */}
        {expiringStock.length > 0 && (
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Expiring Soon</h3>
                <p className="text-sm text-gray-500">Items near expiry</p>
              </div>
              <span className="bg-red-500 text-white text-xs px-3 py-1 rounded-full font-bold">
                {expiringStock.length}
              </span>
            </div>
            <div className="space-y-2">
              {expiringStock.slice(0, 5).map((item) => (
                <div key={item.id} className="flex items-center justify-between p-2 bg-red-50 rounded-lg">
                  <div>
                    <p className="font-medium text-sm text-gray-900">{item.name}</p>
                    <p className="text-xs text-gray-500">
                      Expires in <span className={`font-semibold ${
                        item.urgency === 'critical' ? 'text-red-600' : 'text-orange-600'
                      }`}>{item.daysUntilExpiry} days</span>
                    </p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                    item.urgency === 'critical' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
                  }`}>
                    {item.urgency}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}