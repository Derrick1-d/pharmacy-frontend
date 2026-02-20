import ActionButtons from '../../components/common/ActionButtons.tsx';

export interface Drug {
  id: string;
  name: string;
  dosageForm: string;
  strength: string;
  batchCode: string;
  sellingPrice: number;
  reorderLevel: number;
  createdAt?: string | Date; // Optional: for date sorting
}

interface DrugTableConfigProps {
  onView: (drug: Drug) => void;
  onEdit: (drug: Drug) => void;
  onDelete: (drugId: string) => void;
}

export const getDrugTableColumns = ({ onView, onEdit, onDelete }: DrugTableConfigProps) => [
  { 
    header: 'Name', 
    accessor: 'name' as keyof Drug,
    sortable: true,
    sortKey: 'name' as keyof Drug,
  },
  { 
    header: 'Form', 
    accessor: 'dosageForm' as keyof Drug,
    sortable: true,
    sortKey: 'dosageForm' as keyof Drug,
  },
  { 
    header: 'Strength', 
    accessor: 'strength' as keyof Drug,
    sortable: true,
    sortKey: 'strength' as keyof Drug,
  },
  { 
    header: 'Batch Code', 
    accessor: 'batchCode' as keyof Drug,
    sortable: true,
    sortKey: 'batchCode' as keyof Drug,
  },
  {
    header: 'Selling Price',
    accessor: ((row: Drug) => {
      const price = Number(row.sellingPrice) || 0;
      return `$${price.toFixed(2)}`;
    }) as any,
    sortable: true,
    sortKey: 'sellingPrice' as keyof Drug,
  },
  { 
    header: 'Reorder Level', 
    accessor: 'reorderLevel' as keyof Drug,
    sortable: true,
    sortKey: 'reorderLevel' as keyof Drug,
  },
  {
    header: 'Actions',
    accessor: ((row: Drug) => (
      <ActionButtons
        onView={() => onView(row)}
        onEdit={() => onEdit(row)}
        onDelete={() => onDelete(row.id)}
      />
    )) as any,
    sortable: false, // Actions column shouldn't be sortable
  },
];