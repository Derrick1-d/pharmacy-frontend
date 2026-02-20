import { useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { fetchSales } from '../features/sales/salesSlice';
import { FiArrowLeft, FiCalendar, FiDollarSign } from 'react-icons/fi';
import Table from '../components/common/Table';
import { getSalesTableColumns } from './tables/salesTableConfig';
import { useState } from 'react';
import SaleViewModal from './modals/SaleViewModal';
import type { Sale } from './tables/salesTableConfig';

export default function SalesDetails() {
  const { date } = useParams<{ date: string }>();
  const [searchParams] = useSearchParams();
  const groupBy = searchParams.get('groupBy') as 'day' | 'month' || 'day';
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { list: allSales, loading } = useAppSelector((state) => state.sales);

  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchSales());
  }, [dispatch]);

  // Filter sales for this specific date/month
  const filteredSales = allSales.filter((sale) => {
    const saleDate = new Date(sale.saleDate);
    
    if (groupBy === 'day') {
      const saleDateStr = saleDate.toISOString().split('T')[0];
      return saleDateStr === date;
    } else {
      const saleMonth = `${saleDate.getFullYear()}-${String(saleDate.getMonth() + 1).padStart(2, '0')}`;
      return saleMonth === date;
    }
  });

  // Calculate statistics for this period
  const totalRevenue = filteredSales.reduce((sum, sale) => sum + Number(sale.totalAmount), 0);
  const totalItems = filteredSales.reduce((sum, sale) => sum + (sale.items?.length || 0), 0);
  const averageSale = filteredSales.length > 0 ? totalRevenue / filteredSales.length : 0;

  const paymentBreakdown = filteredSales.reduce((acc: any, sale) => {
    acc[sale.paymentMethod] = (acc[sale.paymentMethod] || 0) + Number(sale.totalAmount);
    return acc;
  }, {});

  const openViewModal = (sale: Sale) => {
    setSelectedSale(sale);
    setIsViewModalOpen(true);
  };

  const closeViewModal = () => {
    setIsViewModalOpen(false);
    setSelectedSale(null);
  };

  const columns = getSalesTableColumns({
    onView: openViewModal,
  });

  const formatDateHeader = () => {
    if (!date) return '';
    
    if (groupBy === 'day') {
      return new Date(date).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } else {
      return new Date(date + '-01').toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
      });
    }
  };

  return (
    <div>
      {/* Header with Back Button */}
      <div className=" mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/sales-history')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <FiArrowLeft className="text-xl text-gray-600" />
            </button>
            <div className="bg-purple-100 p-2 rounded-lg">
              <FiCalendar className="text-xl text-purple-600" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Sales for {formatDateHeader()}</h1>
              <p className="text-xs text-gray-500">{filteredSales.length} transactions</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      {/* <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4"> */}
        {/* <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-md p-3 text-white">
          <div>
            <p className="text-xs font-medium text-blue-100">Total Sales</p>
            <p className="text-2xl font-bold mt-0.5">{filteredSales.length}</p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-md p-3 text-white">
          <div>
            <p className="text-xs font-medium text-green-100">Total Revenue</p>
            <p className="text-2xl font-bold mt-0.5">${totalRevenue.toFixed(2)}</p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md p-3 text-white">
          <div>
            <p className="text-xs font-medium text-orange-100">Items Sold</p>
            <p className="text-2xl font-bold mt-0.5">{totalItems}</p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow-md p-3 text-white">
          <div>
            <p className="text-xs font-medium text-purple-100">Average Sale</p>
            <p className="text-2xl font-bold mt-0.5">${averageSale.toFixed(2)}</p>
          </div>
        </div> */}
      {/* </div> */}

      {/* Payment Breakdown */}
      {Object.keys(paymentBreakdown).length > 0 && (
        <div className=" mb-4">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">Payment Method Breakdown</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {Object.entries(paymentBreakdown).map(([method, amount]: [string, any]) => (
              <div key={method} className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-600 capitalize mb-1">{method.replace('_', ' ')}</p>
                <p className="text-lg font-bold text-gray-900">${Number(amount).toFixed(2)}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sales Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <Table
          columns={columns}
          data={filteredSales}
          loading={loading}
          emptyMessage="No sales for this period"
          searchable={true}
          searchPlaceholder="Search transactions..."
        />
      </div>

      {/* View Sale Modal */}
      <SaleViewModal
        isOpen={isViewModalOpen}
        onClose={closeViewModal}
        sale={selectedSale}
      />
    </div>
  );
}