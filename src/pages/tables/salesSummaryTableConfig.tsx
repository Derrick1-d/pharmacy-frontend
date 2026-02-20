import ActionButtons from '../../components/common/ActionButtons.tsx';

export interface SalesSummary {
  id: string;
  date: string;
  salesCount: number;
  totalAmount: number;
  totalItems: number;
  paymentMethods: { [key: string]: number };
}

interface SalesSummaryTableConfigProps {
  onView: (date: string) => void;
  groupBy: 'day' | 'month';
}

export const getSalesSummaryTableColumns = ({ onView, groupBy }: SalesSummaryTableConfigProps) => [
  {
    header: groupBy === 'day' ? 'Date' : 'Month',
    accessor: ((row: SalesSummary) => {
      if (groupBy === 'day') {
        return new Date(row.date).toLocaleDateString('en-US', {
          weekday: 'short',
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        });
      } else {
        return new Date(row.date + '-01').toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
        });
      }
    }) as any,
    sortable: true,
    sortKey: 'date' as keyof SalesSummary,
  },
  {
    header: 'Sales Count',
    accessor: ((row: SalesSummary) => {
      return (
        <div className="flex items-center gap-2">
          <span className="font-bold text-lg text-blue-600">{row.salesCount}</span>
          <span className="text-xs text-gray-500">
            transaction{row.salesCount !== 1 ? 's' : ''}
          </span>
        </div>
      );
    }) as any,
    sortable: true,
    sortKey: 'salesCount' as keyof SalesSummary,
  },
  {
    header: 'Total Revenue',
    accessor: ((row: SalesSummary) => {
      return (
        <span className="text-lg font-bold text-green-600">
          ${Number(row.totalAmount).toFixed(2)}
        </span>
      );
    }) as any,
    sortable: true,
    sortKey: 'totalAmount' as keyof SalesSummary,
  },
  {
    header: 'Items Sold',
    accessor: ((row: SalesSummary) => {
      return (
        <span className="font-semibold text-gray-900">{row.totalItems}</span>
      );
    }) as any,
    sortable: true,
    sortKey: 'totalItems' as keyof SalesSummary,
  },
  {
    header: 'Payment Methods',
    accessor: ((row: SalesSummary) => {
      return (
        <div className="flex flex-wrap gap-1">
          {Object.entries(row.paymentMethods).map(([method, count]) => {
            const colors: any = {
              cash: 'bg-green-100 text-green-700',
              card: 'bg-blue-100 text-blue-700',
              mobile_money: 'bg-purple-100 text-purple-700',
              insurance: 'bg-orange-100 text-orange-700',
            };
            return (
              <span
                key={method}
                className={`text-xs px-2 py-1 rounded-full font-medium ${colors[method] || 'bg-gray-100 text-gray-700'}`}
              >
                {method.replace('_', ' ')}: {count}
              </span>
            );
          })}
        </div>
      );
    }) as any,
  },
  {
    header: 'Actions',
    accessor: ((row: SalesSummary) => (
      <ActionButtons
        onView={() => onView(row.date)}
        viewLabel="View Details"
      />
    )) as any,
    sortable: false,
  },
];