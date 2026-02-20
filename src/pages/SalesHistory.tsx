import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { fetchSales } from '../features/sales/salesSlice';
import { useNavigate } from 'react-router-dom';
import { FiDollarSign, FiCalendar, FiPackage, FiDownload, FiTrendingUp, FiEye } from 'react-icons/fi';
import Table from '../components/common/Table';
import { getSalesSummaryTableColumns } from './tables/salesSummaryTableConfig';
import type { SalesSummary } from './tables/salesSummaryTableConfig';


export default function SalesHistory() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { list: sales, loading } = useAppSelector((state) => state.sales);

  const [groupBy, setGroupBy] = useState<'day' | 'month'>('day');

  useEffect(() => {
    dispatch(fetchSales());
  }, [dispatch]);

  // Group sales by day or month
  const groupedSales = (): SalesSummary[] => {
    const groups: { [key: string]: any[] } = {};

    sales.forEach((sale) => {
      const date = new Date(sale.saleDate);
      let key: string;
      
      if (groupBy === 'day') {
        key = date.toISOString().split('T')[0]; // YYYY-MM-DD
      } else {
        key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`; // YYYY-MM
      }

      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(sale);
    });

    // Convert to array and calculate totals
    return Object.entries(groups).map(([date, salesList]) => {
      const totalAmount = salesList.reduce((sum, sale) => sum + Number(sale.totalAmount), 0);
      const totalItems = salesList.reduce((sum, sale) => sum + (sale.items?.length || 0), 0);
      
      // Count payment methods
      const paymentMethods = salesList.reduce((acc: any, sale) => {
        acc[sale.paymentMethod] = (acc[sale.paymentMethod] || 0) + 1;
        return acc;
      }, {});

      return {
        id: date,
        date,
        salesCount: salesList.length,
        totalAmount,
        totalItems,
        paymentMethods,
      };
    }).sort((a, b) => b.date.localeCompare(a.date)); // Most recent first
  };

  const summaryData = groupedSales();

  // Calculate statistics
  const totalRevenue = sales.reduce((sum, sale) => sum + Number(sale.totalAmount), 0);
  const totalSales = sales.length;
  
  const todaySales = sales.filter((sale) => {
    const saleDate = new Date(sale.saleDate);
    const today = new Date();
    return saleDate.toDateString() === today.toDateString();
  });
  const todayRevenue = todaySales.reduce((sum, sale) => sum + Number(sale.totalAmount), 0);

  const thisWeekSales = sales.filter((sale) => {
    const saleDate = new Date(sale.saleDate);
    const weekAgo = new Date(new Date().getTime() - 7 * 24 * 60 * 60 * 1000);
    return saleDate >= weekAgo;
  });
  const weekRevenue = thisWeekSales.reduce((sum, sale) => sum + Number(sale.totalAmount), 0);

  const averageSaleValue = totalSales > 0 ? totalRevenue / totalSales : 0;

  const handleViewDetails = (date: string) => {
    navigate(`/sales-history/${date}?groupBy=${groupBy}`);
  };

  const exportToCSV = () => {
    const headers = ['Date', 'Sales Count', 'Total Revenue', 'Total Items'];
    const rows = summaryData.map((summary) => [
      summary.date,
      summary.salesCount,
      summary.totalAmount.toFixed(2),
      summary.totalItems,
    ]);

    const csv = [
      headers.join(','),
      ...rows.map((row) => row.join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sales-summary-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const columns = getSalesSummaryTableColumns({
    onView: handleViewDetails,
    groupBy,
  });

  return (
    <div>
      {/* Header Card */}
      <div className=" mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-purple-100 p-2 rounded-lg">
              <FiDollarSign className="text-xl text-purple-600" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Sales History</h1>
              <p className="text-xs text-gray-500">View and manage all sales transactions</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Group By Toggle */}
            <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setGroupBy('day')}
                className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                  groupBy === 'day'
                    ? 'bg-white text-green-600 font-semibold shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                By Day
              </button>
              <button
                onClick={() => setGroupBy('month')}
                className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                  groupBy === 'month'
                    ? 'bg-white text-green-600 font-semibold shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                By Month
              </button>
            </div>
            <button
              onClick={exportToCSV}
              className="flex items-center gap-2 px-3 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors text-sm"
            >
              <FiDownload className="text-lg" />
              <span>Export</span>
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards with Gradient Backgrounds */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 mb-4">
        {/* Total Sales - Blue Gradient */}
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-md p-3 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-blue-100">Total Sales</p>
              <p className="text-2xl font-bold mt-0.5">{totalSales}</p>
              <p className="text-xs text-blue-100 mt-1">All time</p>
            </div>
            <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
              <FiPackage className="text-2xl" />
            </div>
          </div>
        </div>

        {/* Total Revenue - Green Gradient */}
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-md p-3 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-green-100">Total Revenue</p>
              <p className="text-2xl font-bold mt-0.5">${totalRevenue.toFixed(2)}</p>
              <p className="text-xs text-green-100 mt-1">All transactions</p>
            </div>
            <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
              <FiDollarSign className="text-2xl" />
            </div>
          </div>
        </div>

        {/* Today's Sales - Orange Gradient */}
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md p-3 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-orange-100">Today's Sales</p>
              <p className="text-2xl font-bold mt-0.5">{todaySales.length}</p>
              <p className="text-xs text-orange-100 mt-1">${todayRevenue.toFixed(2)}</p>
            </div>
            <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
              <FiCalendar className="text-2xl" />
            </div>
          </div>
        </div>

        {/* This Week - Purple Gradient */}
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow-md p-3 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-purple-100">This Week</p>
              <p className="text-2xl font-bold mt-0.5">{thisWeekSales.length}</p>
              <p className="text-xs text-purple-100 mt-1">${weekRevenue.toFixed(2)}</p>
            </div>
            <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
              <FiTrendingUp className="text-2xl" />
            </div>
          </div>
        </div>

        {/* Average Sale Value - Indigo Gradient */}
        <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg shadow-md p-3 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-indigo-100">Avg Sale Value</p>
              <p className="text-2xl font-bold mt-0.5">${averageSaleValue.toFixed(2)}</p>
              <p className="text-xs text-indigo-100 mt-1">Per transaction</p>
            </div>
            <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
              <FiDollarSign className="text-2xl" />
            </div>
          </div>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <Table
          columns={columns}
          data={summaryData}
          loading={loading}
          emptyMessage="No sales transactions yet"
          searchable={true}
          searchPlaceholder="Search by date..."
        />
      </div>
    </div>
  );
}