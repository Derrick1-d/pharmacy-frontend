import { FiPlus, FiAlertTriangle } from 'react-icons/fi';

export interface DrugForSale {
  id: string;
  name: string;
  dosageForm: string;
  strength: string;
  batchCode: string;
  sellingPrice: number;
  availableStock?: number;
}

interface SalesDrugTableConfigProps {
  onAddToCart: (drugId: string) => void;
  cartItems: { drugId: string; quantity: number }[];
}

export const getSalesDrugTableColumns = ({ onAddToCart, cartItems }: SalesDrugTableConfigProps) => [
  {
    header: 'Drug Name',
    accessor: ((row: DrugForSale) => {
      return (
        <div>
          <p className="font-semibold text-sm text-gray-900">{row.name}</p>
          <p className="text-xs text-gray-500">{row.dosageForm} - {row.strength}</p>
        </div>
      );
    }) as any,
    sortable: true,
    sortKey: 'name' as keyof DrugForSale,
  },
  {
    header: 'Batch Code',
    accessor: 'batchCode' as keyof DrugForSale,
    sortable: true,
    sortKey: 'batchCode' as keyof DrugForSale,
  },
  {
    header: 'Price',
    accessor: ((row: DrugForSale) => {
      return (
        <span className="text-base font-bold text-green-600">
          ${Number(row.sellingPrice).toFixed(2)}
        </span>
      );
    }) as any,
    sortable: true,
    sortKey: 'sellingPrice' as keyof DrugForSale,
  },
  {
    header: 'Stock',
    accessor: ((row: DrugForSale) => {
      const stock = row.availableStock || 0;
      const isLow = stock > 0 && stock <= 10;
      const isOut = stock === 0;
      
      return (
        <span className={`text-xs px-2 py-1 rounded-full font-medium inline-flex items-center gap-1 ${
          isOut ? 'bg-red-100 text-red-700' :
          isLow ? 'bg-orange-100 text-orange-700' :
          'bg-blue-100 text-blue-700'
        }`}>
          {isOut && <FiAlertTriangle />}
          {isLow && <FiAlertTriangle />}
          {stock} units
        </span>
      );
    }) as any,
    sortable: true,
    sortKey: 'availableStock' as keyof DrugForSale,
  },
  {
    header: 'In Cart',
    accessor: ((row: DrugForSale) => {
      const cartItem = cartItems.find(item => item.drugId === row.id);
      return cartItem ? (
        <span className="bg-green-500 text-white text-xs px-2 py-1 rounded-full font-medium">
          {cartItem.quantity}
        </span>
      ) : (
        <span className="text-gray-400 text-xs">-</span>
      );
    }) as any,
  },
  {
    header: 'Action',
    accessor: ((row: DrugForSale) => {
      const isOutOfStock = (row.availableStock || 0) === 0;
      
      return (
        <button
          onClick={() => onAddToCart(row.id)}
          disabled={isOutOfStock}
          className={`flex items-center gap-1 px-3 py-1.5 rounded-lg transition-colors text-sm font-medium ${
            isOutOfStock
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
              : 'bg-green-500 hover:bg-green-600 text-white'
          }`}
        >
          <FiPlus className="text-base" />
          Add
        </button>
      );
    }) as any,
    sortable: false,
  },
];