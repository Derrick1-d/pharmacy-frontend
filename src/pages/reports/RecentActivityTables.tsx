import { useAppSelector } from '../../app/hooks';
import { FiPackage, FiTruck, FiShoppingBag } from 'react-icons/fi';
import Table from '../../components/common/Table';

export default function RecentActivityTables() {
  const drugs = useAppSelector((state) => state.drugs?.list || []);
  const suppliers = useAppSelector((state) => state.suppliers?.list || []);
  const inventory = useAppSelector((state) => state.inventory?.list || []);

  const recentDrugs = [...drugs]
    .filter(d => d.createdAt) 
    .sort((a, b) => 
      new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    )
    .slice(0, 5);

  const recentSuppliers = [...suppliers]
    .filter(s => s.createdAt) 
    .sort((a, b) => 
      new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    )
    .slice(0, 5);

  const recentInventory = [...inventory]
    .filter(i => i.createdAt) 
    .sort((a, b) => 
      new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    )
    .slice(0, 5);

  const drugColumns = [
    { header: 'Drug Name', accessor: 'name' as const, sortable: false },
    { header: 'Form', accessor: 'dosageForm' as const, sortable: false },
    { header: 'Strength', accessor: 'strength' as const, sortable: false },
    { 
      header: 'Price', 
      accessor: ((row: any) => `$${Number(row.sellingPrice || 0).toFixed(2)}`) as any,
      sortable: false 
    },
    { 
      header: 'Added', 
      accessor: ((row: any) => row.createdAt ? new Date(row.createdAt).toLocaleDateString() : 'N/A') as any,
      sortable: false 
    },
  ];

  const supplierColumns = [
    { header: 'Supplier Name', accessor: 'name' as const, sortable: false },
    { header: 'Phone', accessor: 'phone' as const, sortable: false },
    { header: 'Email', accessor: 'email' as const, sortable: false },
    { 
      header: 'Added', 
      accessor: ((row: any) => row.createdAt ? new Date(row.createdAt).toLocaleDateString() : 'N/A') as any,
      sortable: false 
    },
  ];

  const inventoryColumns = [
    { 
      header: 'Drug', 
      accessor: ((row: any) => row.drug?.name || 'N/A') as any,
      sortable: false 
    },
    { header: 'Batch', accessor: 'batchCode' as const, sortable: false },
    { header: 'Quantity', accessor: 'quantity' as const, sortable: false },
    { 
      header: 'Cost Price', 
      accessor: ((row: any) => `$${Number(row.costPrice || 0).toFixed(2)}`) as any,
      sortable: false 
    },
    { 
      header: 'Added', 
      accessor: ((row: any) => row.createdAt ? new Date(row.createdAt).toLocaleDateString() : 'N/A') as any,
      sortable: false 
    },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
      {/* Recently Added Drugs */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-green-50 to-green-100 border-b border-green-200 p-3">
          <div className="flex items-center gap-2">
            <FiPackage className="text-green-600" />
            <h3 className="text-sm font-semibold text-gray-900">Recently Added Drugs</h3>
          </div>
        </div>
        <div className="p-2">
          <Table
            columns={drugColumns}
            data={recentDrugs}
            loading={false}
            emptyMessage="No recent drugs"
            searchable={false}
          />
        </div>
      </div>

      {/* Recently Added Suppliers */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-50 to-blue-100 border-b border-blue-200 p-3">
          <div className="flex items-center gap-2">
            <FiTruck className="text-blue-600" />
            <h3 className="text-sm font-semibold text-gray-900">Recently Added Suppliers</h3>
          </div>
        </div>
        <div className="p-2">
          <Table
            columns={supplierColumns}
            data={recentSuppliers}
            loading={false}
            emptyMessage="No recent suppliers"
            searchable={false}
          />
        </div>
      </div>

      {/* Recently Added Inventory */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-purple-50 to-purple-100 border-b border-purple-200 p-3">
          <div className="flex items-center gap-2">
            <FiShoppingBag className="text-purple-600" />
            <h3 className="text-sm font-semibold text-gray-900">Recently Added Stock</h3>
          </div>
        </div>
        <div className="p-2">
          <Table
            columns={inventoryColumns}
            data={recentInventory}
            loading={false}
            emptyMessage="No recent inventory"
            searchable={false}
          />
        </div>
      </div>
    </div>
  );
}