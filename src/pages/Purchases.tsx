import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { fetchSuppliers } from '../features/suppliers/suppliersSlice';
import { fetchDrugs } from '../features/drugs/drugsSlice';
import { fetchPurchases } from '../features/purchases/purchasesSlice';
import Table from '../components/common/Table';
import Button from '../components/common/Button';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { useToast } from '../components/common/ToastProvider';
import PurchaseCreateModal from './modals/PurchaseCreateModal.tsx';
import PurchaseViewModal from './modals/PurchaseViewModal';
import { getPurchaseTableColumns } from './tables/purchaseTableConfig';
import type { Purchase } from './tables/purchaseTableConfig';
import { FiShoppingBag, FiPlus } from 'react-icons/fi';

export default function Purchases() {
  const dispatch = useAppDispatch();
  const { showToast } = useToast();
  const purchases = useAppSelector((s) => s.purchase?.list || s.purchases?.list || []);
  const loading = useAppSelector((s) => s.purchase?.loading || s.purchases?.loading || false);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedPurchase, setSelectedPurchase] = useState<Purchase | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; purchaseId: string | null }>({
    isOpen: false,
    purchaseId: null,
  });

  useEffect(() => {
    dispatch(fetchSuppliers());
    dispatch(fetchDrugs());
    dispatch(fetchPurchases());
  }, [dispatch]);

  const openViewModal = (purchase: Purchase) => {
    setSelectedPurchase(purchase);
    setIsViewModalOpen(true);
  };

  const openDeleteConfirm = (id: string) => {
    setDeleteConfirm({ isOpen: true, purchaseId: id });
  };

  const handleDeletePurchase = async () => {
    if (!deleteConfirm.purchaseId) return;
    try {
      // dispatch(removePurchase(deleteConfirm.purchaseId)).unwrap();
      showToast('success', 'Purchase deleted successfully');
      setDeleteConfirm({ isOpen: false, purchaseId: null });
    } catch (error: any) {
      showToast('error', error?.message || 'Failed to delete purchase');
      setDeleteConfirm({ isOpen: false, purchaseId: null });
    }
  };

  const columns = getPurchaseTableColumns({
    onView: openViewModal,
    onDelete: openDeleteConfirm,
  });

  return (
    <div>
      {/* Header Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 p-2 rounded-lg">
              <FiShoppingBag className="text-xl text-blue-600" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Purchase Management</h1>
              <p className="text-xs text-gray-500">Manage your purchase orders</p>
            </div>
          </div>
          <Button variant="success" onClick={() => setIsCreateModalOpen(true)}>
            <FiPlus className="h-4 w-4 mr-1.5 inline" />
            <span className="text-sm">New Purchase Order</span>
          </Button>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <Table
          columns={columns}
          data={purchases}
          loading={loading}
          emptyMessage="No purchase orders yet"
          searchable={true}
          searchPlaceholder="Search purchases..."
        />
      </div>

      {/* Create Modal */}
      <PurchaseCreateModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />

      {/* View Modal */}
      <PurchaseViewModal
        isOpen={isViewModalOpen}
        onClose={() => {
          setIsViewModalOpen(false);
          setSelectedPurchase(null);
        }}
        purchase={selectedPurchase}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, purchaseId: null })}
        onConfirm={handleDeletePurchase}
        title="Delete Purchase"
        message="Are you sure you want to delete this purchase order? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
}