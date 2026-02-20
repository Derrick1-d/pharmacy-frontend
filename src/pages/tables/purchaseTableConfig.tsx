import type { ReactNode } from 'react';
import ActionButtons from '../../components/common/ActionButtons';

export interface PurchaseItem {
  id: string;
  drug: { id: string; name: string; batchCode?: string };
  inventory?: { batchCode?: string };
  batchCode?: string;
  expiryDate: string;
  quantity: number;
  unitCost: number;
}

export interface Purchase {
  id: string;
  supplier: { id: string; name: string };
  items: PurchaseItem[];
  totalAmount: number;
  purchaseDate: string;
  createdAt?: string;
}

interface PurchaseTableConfigProps {
  onView: (purchase: Purchase) => void;
  onDelete: (id: string) => void;
}

export const getPurchaseTableColumns = ({ onView, onDelete }: PurchaseTableConfigProps) => [
  {
    header: 'Supplier',
    accessor: ((row: Purchase) => (
      <div>
        <p className="font-semibold text-sm text-gray-900">{row.supplier?.name || 'N/A'}</p>
      </div>
    )) as any,
    sortable: true,
    sortKey: 'supplier' as const,
  },
  {
    header: 'Date',
    accessor: ((row: Purchase) => (
      <span className="text-sm text-gray-700">
        {new Date(row.purchaseDate || row.createdAt || '').toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        })}
      </span>
    )) as any,
    sortable: true,
    sortKey: 'purchaseDate' as const,
  },
  {
    header: 'Items',
    accessor: ((row: Purchase) => (
      <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full font-medium">
        {row.items?.length || 0} item{(row.items?.length || 0) !== 1 ? 's' : ''}
      </span>
    )) as any,
    sortable: false,
  },
  {
    header: 'Total Amount',
    accessor: ((row: Purchase) => (
      <span className="font-bold text-green-600 text-sm">
        ${Number(row.totalAmount || 0).toFixed(2)}
      </span>
    )) as any,
    sortable: true,
    sortKey: 'totalAmount' as const,
  },
  {
    header: 'Actions',
    accessor: ((row: Purchase) => (
      <ActionButtons
        onView={() => onView(row)}
        onDelete={() => onDelete(row.id)}
      />
    )) as any,
    sortable: false,
  },
];