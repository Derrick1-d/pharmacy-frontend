import Modal from '../../components/common/Modal';
import type { Supplier } from '../tables/supplierTableConfig';

interface SupplierViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  supplier: Supplier | null;
}

export default function SupplierViewModal({ isOpen, onClose, supplier }: SupplierViewModalProps) {
  if (!supplier) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Supplier Details">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-500">Name</label>
            <p className="mt-1 text-sm text-gray-900">{supplier.name}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-500">Phone</label>
            <p className="mt-1 text-sm text-gray-900">{supplier.phone}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-500">Email</label>
            <p className="mt-1 text-sm text-gray-900">{supplier.email || 'N/A'}</p>
          </div>

          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-500">Address</label>
            <p className="mt-1 text-sm text-gray-900">{supplier.address || 'N/A'}</p>
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
}