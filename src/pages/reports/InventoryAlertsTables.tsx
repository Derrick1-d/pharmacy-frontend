import { useAppSelector } from '../../app/hooks';
import { FiAlertTriangle, FiClock } from 'react-icons/fi';
import Table from '../../components/common/Table';

export default function InventoryAlertsTables() {
  const lowStock = useAppSelector((state) => state.reports?.lowStock || []);
  const expiringStock = useAppSelector((state) => state.reports?.expiringStock || []);

  const lowStockColumns = [
    { header: 'Drug Name', accessor: 'name' as const, sortable: true },
    { 
      header: 'Current Stock', 
      accessor: ((row: any) => (
        <span className="font-semibold text-orange-600">{row.currentStock}</span>
      )) as any,
      sortable: true,
      sortKey: 'currentStock' as const
    },
    { 
      header: 'Minimum Stock', 
      accessor: 'minimumStock' as const, 
      sortable: true 
    },
    { 
      header: 'Status', 
      accessor: ((row: any) => (
        <span className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded-full font-medium">
          Low Stock
        </span>
      )) as any,
      sortable: false 
    },
  ];

  const expiringColumns = [
    { 
      header: 'Drug Name', 
      accessor: ((row: any) => row.name || 'N/A') as any,
      sortable: true,
      sortKey: 'name' as const
    },
    { header: 'Batch Code', accessor: 'batchCode' as const, sortable: false },
    { 
      header: 'Expiry Date', 
      accessor: ((row: any) => new Date(row.expiryDate).toLocaleDateString()) as any,
      sortable: true,
      sortKey: 'expiryDate' as const
    },
    { 
      header: 'Days Left', 
      accessor: ((row: any) => (
        <span className={`font-semibold ${
          row.daysUntilExpiry <= 7 ? 'text-red-600' : 
          row.daysUntilExpiry <= 30 ? 'text-orange-600' : 'text-yellow-600'
        }`}>
          {row.daysUntilExpiry} days
        </span>
      )) as any,
      sortable: true,
      sortKey: 'daysUntilExpiry' as const
    },
    { header: 'Quantity', accessor: 'quantity' as const, sortable: true },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Low Stock Items */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-orange-50 to-orange-100 border-b border-orange-200 p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FiAlertTriangle className="text-orange-600" />
              <h3 className="text-sm font-semibold text-gray-900">Low Stock Items</h3>
            </div>
            <span className="bg-orange-500 text-white text-xs px-2 py-1 rounded-full font-bold">
              {lowStock.length}
            </span>
          </div>
        </div>
        <Table
          columns={lowStockColumns}
          data={lowStock}
          loading={false}
          emptyMessage="No low stock items"
          searchable={true}
          searchPlaceholder="Search low stock..."
        />
      </div>

      {/* Expiring Soon Items */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-red-50 to-red-100 border-b border-red-200 p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FiClock className="text-red-600" />
              <h3 className="text-sm font-semibold text-gray-900">Expiring Soon</h3>
            </div>
            <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full font-bold">
              {expiringStock.length}
            </span>
          </div>
        </div>
        <Table
          columns={expiringColumns}
          data={expiringStock}
          loading={false}
          emptyMessage="No expiring items"
          searchable={true}
          searchPlaceholder="Search expiring items..."
        />
      </div>
    </div>
  );
}