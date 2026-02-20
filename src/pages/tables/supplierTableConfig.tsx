import ActionButtons from '../../components/common/ActionButtons.tsx';

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  createdAt?: string | Date;
}

interface SupplierTableConfigProps {
  onView: (supplier: Supplier) => void;
  onEdit: (supplier: Supplier) => void;
  onDelete: (supplierId: string) => void;
}

export const getSupplierTableColumns = ({ onView, onEdit, onDelete }: SupplierTableConfigProps) => [
  { 
    header: 'Name', 
    accessor: 'name' as keyof Supplier,
    sortable: true,
    sortKey: 'name' as keyof Supplier,
  },
  { 
    header: 'Phone', 
    accessor: 'phone' as keyof Supplier,
    sortable: true,
    sortKey: 'phone' as keyof Supplier,
  },
  { 
    header: 'Email', 
    accessor: 'email' as keyof Supplier,
    sortable: true,
    sortKey: 'email' as keyof Supplier,
  },
  { 
    header: 'Address', 
    accessor: 'address' as keyof Supplier,
    sortable: true,
    sortKey: 'address' as keyof Supplier,
  },
  {
    header: 'Actions',
    accessor: ((row: Supplier) => (
      <ActionButtons
        onView={() => onView(row)}
        onEdit={() => onEdit(row)}
        onDelete={() => onDelete(row.id)}
      />
    )) as any,
    sortable: false,
  },
];