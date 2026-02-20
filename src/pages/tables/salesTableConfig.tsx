import ActionButtons from '../../components/common/ActionButtons.tsx';

export interface Sale {
  id: string;
  saleDate: string | Date;
  paymentMethod: string;
  totalAmount: number;
  items?: Array<{
    id: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
    drug: {
      name: string;
      dosageForm: string;
      strength: string;
    };
    batchCode?: string;
  }>;
}

interface SalesTableConfigProps {
  onView: (sale: Sale) => void;
}

export const getSalesTableColumns = ({ onView }: SalesTableConfigProps) => [
  {
    header: 'Sale ID',
    accessor: ((row: Sale) => `#${row.id.slice(0, 8)}`) as any,
    sortable: true,
    sortKey: 'id' as keyof Sale,
  },
  {
    header: 'Date & Time',
    accessor: ((row: Sale) => {
      return new Date(row.saleDate).toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }) as any,
    sortable: true,
    sortKey: 'saleDate' as keyof Sale,
  },
  {
    header: 'Payment Method',
    accessor: ((row: Sale) => {
      const method = row.paymentMethod.replace('_', ' ');
      const colors: any = {
        cash: 'bg-green-100 text-green-700',
        card: 'bg-blue-100 text-blue-700',
        'mobile money': 'bg-purple-100 text-purple-700',
        insurance: 'bg-orange-100 text-orange-700',
      };
      return (
        <span className={`text-xs px-3 py-1 rounded-full font-medium capitalize ${colors[method] || 'bg-gray-100 text-gray-700'}`}>
          {method}
        </span>
      );
    }) as any,
    sortable: true,
    sortKey: 'paymentMethod' as keyof Sale,
  },
  {
    header: 'Items',
    accessor: ((row: Sale) => {
      const itemCount = row.items?.length || 0;
      return (
        <div className="flex items-center gap-2">
          <span className="font-medium">{itemCount}</span>
          <span className="text-gray-500 text-xs">item{itemCount !== 1 ? 's' : ''}</span>
        </div>
      );
    }) as any,
  },
  {
    header: 'Total Amount',
    accessor: ((row: Sale) => {
      return (
        <span className="text-lg font-bold text-green-600">
          ${Number(row.totalAmount).toFixed(2)}
        </span>
      );
    }) as any,
    sortable: true,
    sortKey: 'totalAmount' as keyof Sale,
  },
  {
    header: 'Actions',
    accessor: ((row: Sale) => (
      <ActionButtons
        onView={() => onView(row)}
        viewLabel="View Details"
      />
    )) as any,
    sortable: false,
  },
];