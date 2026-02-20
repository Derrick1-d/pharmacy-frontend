import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import {
  fetchSuppliers,
  removeSupplier,
} from '../features/suppliers/suppliersSlice';
import Button from '../components/common/Button.tsx';
import Table from '../components/common/Table.tsx';
import ConfirmDialog from '../components/common/ConfirmDialog.tsx';
import { useToast } from '../components/common/ToastProvider.tsx';
import SupplierCreateModal from './modals/SupplierCreateModal';
import SupplierEditModal from './modals/SupplierEditModal';
import SupplierViewModal from './modals/SupplierViewModal';
import { getSupplierTableColumns } from './tables/supplierTableConfig';
import type { Supplier } from './tables/supplierTableConfig';
import { FiTruck, FiPlus } from 'react-icons/fi';

export default function Suppliers() {
  const dispatch = useAppDispatch();
  const { list, loading } = useAppSelector((state) => state.suppliers);
  const { showToast } = useToast();

  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; supplierId: string | null }>({
    isOpen: false,
    supplierId: null,
  });

  useEffect(() => {
    dispatch(fetchSuppliers());
  }, [dispatch]);

  const openEditModal = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setIsEditModalOpen(true);
  };

  const openViewModal = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setIsViewModalOpen(true);
  };

  const closeViewModal = () => {
    setIsViewModalOpen(false);
    setSelectedSupplier(null);
  };

  const openDeleteConfirm = (supplierId: string) => {
    setDeleteConfirm({ isOpen: true, supplierId });
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setSelectedSupplier(null);
  };

  const handleDeleteSupplier = async () => {
    if (!deleteConfirm.supplierId) return;

    try {
      await dispatch(removeSupplier(deleteConfirm.supplierId)).unwrap();
      showToast('success', 'Supplier deleted successfully');
      setDeleteConfirm({ isOpen: false, supplierId: null });
    } catch (error) {
      showToast('error', 'Failed to delete supplier');
      console.error('Delete error:', error);
    }
  };

  const columns = getSupplierTableColumns({
    onView: openViewModal,
    onEdit: openEditModal,
    onDelete: openDeleteConfirm,
  });

  return (
    <div>
      {/* Header Card */}
      <div className="bg-white rounded-lg mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 p-2 rounded-lg">
              <FiTruck className="text-xl text-blue-600" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Suppliers</h1>
              <p className="text-xs text-gray-500">Manage your supplier database</p>
            </div>
          </div>
          <Button variant="success" onClick={() => setIsAddModalOpen(true)}>
            <FiPlus className="h-4 w-4 mr-1.5 inline" />
            <span className="text-sm">Add Supplier</span>
          </Button>
        </div>
      </div>
      

      {/* Table Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <Table 
          columns={columns} 
          data={list} 
          loading={loading} 
          emptyMessage="No suppliers available" 
        />
      </div>

      {/* Add Supplier Modal */}
      <SupplierCreateModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} />

      {/* Edit Supplier Modal */}
      <SupplierEditModal isOpen={isEditModalOpen} onClose={closeEditModal} supplier={selectedSupplier} />

      {/* View Supplier Modal */}
      <SupplierViewModal isOpen={isViewModalOpen} onClose={closeViewModal} supplier={selectedSupplier} />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, supplierId: null })}
        onConfirm={handleDeleteSupplier}
        title="Delete Supplier"
        message="Are you sure you want to delete this supplier? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
}