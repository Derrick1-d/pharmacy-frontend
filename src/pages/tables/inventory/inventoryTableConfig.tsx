import ActionButtons from '../../../components/common/ActionButtons.tsx';

export interface InventoryItem {
  id: string;
  batchCode: string;
  expiryDate: string;
  quantity: number;
  costPrice: number;
  createdAt: string;
  drug: {
    id: string;
    name: string;
    sellingPrice: number;
    dosageForm?: string;
    strength?: string;
  };
}

interface InventoryTableConfigProps {
  onView: (item: InventoryItem) => void;
  onEdit?: (item: InventoryItem) => void;
    onDelete?: (itemId: string) => void; 
}

// Helper functions
const isExpiringSoon = (expiryDate: string) => {
  if (!expiryDate) return false;
  const expiry = new Date(expiryDate);
  const thirtyDaysFromNow = new Date();
  thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
  return expiry <= thirtyDaysFromNow && expiry > new Date();
};

const isExpired = (expiryDate: string) => {
  if (!expiryDate) return false;
  return new Date(expiryDate) < new Date();
};

export const getInventoryTableColumns = ({ onView, onEdit, onDelete  }: InventoryTableConfigProps) => [
  {
    header: 'Drug Name',
    accessor: ((row: InventoryItem) => {
      return (
        <div>
          <p className="font-semibold text-sm text-gray-900">{row.drug?.name || 'N/A'}</p>
          <p className="text-xs text-gray-500">
            {row.drug?.dosageForm} - {row.drug?.strength}
          </p>
        </div>
      );
    }) as any,
    sortable: true,
    sortKey: 'drug' as keyof InventoryItem,
  },
  {
    header: 'Batch Code',
    accessor: ((row: InventoryItem) => {
      return (
        <code className="bg-gray-100 px-2 py-1 rounded text-xs">
          {row.batchCode || 'N/A'}
        </code>
      );
    }) as any,
    sortable: true,
    sortKey: 'batchCode' as keyof InventoryItem,
  },
  {
    header: 'Quantity',
    accessor: ((row: InventoryItem) => {
      const isLow = row.quantity < 10;
      return (
        <span className={`font-semibold ${isLow ? 'text-orange-600' : 'text-gray-900'}`}>
          {row.quantity}
          {isLow && <span className="ml-1">⚠️</span>}
        </span>
      );
    }) as any,
    sortable: true,
    sortKey: 'quantity' as keyof InventoryItem,
  },
  {
    header: 'Cost Price',
    accessor: ((row: InventoryItem) => {
      return (
        <span className="text-sm font-medium text-gray-900">
          ${Number(row.costPrice || 0).toFixed(2)}
        </span>
      );
    }) as any,
    sortable: true,
    sortKey: 'costPrice' as keyof InventoryItem,
  },
  {
    header: 'Selling Price',
    accessor: ((row: InventoryItem) => {
      return (
        <span className="text-sm font-semibold text-green-600">
          ${Number(row.drug?.sellingPrice || 0).toFixed(2)}
        </span>
      );
    }) as any,
  },
  {
    header: 'Expiry Date',
    accessor: ((row: InventoryItem) => {
      const expired = isExpired(row.expiryDate);
      const expiringSoon = isExpiringSoon(row.expiryDate);
      
      return (
        <div>
          <p className="text-sm text-gray-900">
            {row.expiryDate ? new Date(row.expiryDate).toLocaleDateString() : 'N/A'}
          </p>
          {expired && (
            <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
              Expired
            </span>
          )}
          {!expired && expiringSoon && (
            <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">
              Expiring Soon
            </span>
          )}
        </div>
      );
    }) as any,
    sortable: true,
    sortKey: 'expiryDate' as keyof InventoryItem,
  },
  {
    header: 'Status',
    accessor: ((row: InventoryItem) => {
      const expired = isExpired(row.expiryDate);
      const expiringSoon = isExpiringSoon(row.expiryDate);
      const lowStock = row.quantity < 10;
      
      if (expired) {
        return <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full font-medium">Expired</span>;
      }
      if (expiringSoon) {
        return <span className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded-full font-medium">Expiring Soon</span>;
      }
      if (lowStock) {
        return <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full font-medium">Low Stock</span>;
      }
      return <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">Good</span>;
    }) as any,
  },
  {
    header: 'Actions',
    accessor: ((row: InventoryItem) => (
      <ActionButtons
        onView={() => onView(row)}
        onEdit={onEdit ? () => onEdit(row) : undefined}
        onDelete={onDelete ? () => onDelete(row.id) : undefined}
        viewLabel="View Details"
        editLabel="Edit Stock"
        deleteLabel="Remove"
      />
    )) as any,
    sortable: false,
  },
];