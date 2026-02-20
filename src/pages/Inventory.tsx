import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { fetchInventory, deleteStock } from '../features/inventory/inventorySlice';
import { fetchDrugs } from '../features/drugs/drugsSlice';
import { FiPackage, FiPlus } from 'react-icons/fi';
import Button from '../components/common/Button';
import Table from '../components/common/Table';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { useToast } from '../components/common/ToastProvider';
import InventoryAddModal from './modals/inventory/InventoryAddModal';
import InventoryEditModal from './modals/inventory/InventoryEditModal';
import InventoryViewModal from './modals/inventory/InventoryViewModal';
import { getInventoryTableColumns } from './tables/inventory/inventoryTableConfig';
import type { InventoryItem } from './tables/inventory/inventoryTableConfig';

export default function Inventory() {
  const dispatch = useAppDispatch();
  const { showToast } = useToast();
  const { list, loading } = useAppSelector((state) => state.inventory);
  const drugs = useAppSelector((state) => state.drugs.list);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; itemId: string | null }>({
    isOpen: false,
    itemId: null,
  });

  useEffect(() => {
    dispatch(fetchInventory());
    dispatch(fetchDrugs());
  }, [dispatch]);

  const openViewModal = (item: InventoryItem) => {
    setSelectedItem(item);
    setIsViewModalOpen(true);
  };

  const openEditModal = (item: InventoryItem) => {
    setSelectedItem(item);
    setIsEditModalOpen(true);
  };

  const openDeleteConfirm = (itemId: string) => {
    setDeleteConfirm({ isOpen: true, itemId });
  };

  const closeViewModal = () => {
    setIsViewModalOpen(false);
    setSelectedItem(null);
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setSelectedItem(null);
  };

  const handleDeleteStock = async () => {
    if (!deleteConfirm.itemId) return;

    try {
      await dispatch(deleteStock(deleteConfirm.itemId)).unwrap();
      showToast('success', 'Stock removed successfully');
      setDeleteConfirm({ isOpen: false, itemId: null });
    } catch (error) {
      showToast('error', 'Failed to remove stock');
      console.error('Delete error:', error);
    }
  };

  const columns = getInventoryTableColumns({
    onView: openViewModal,
    onEdit: openEditModal,
    onDelete: openDeleteConfirm,
  });

  const safeList = Array.isArray(list) ? list : [];

  return (
    <div>
      {/* Header Card */}
      <div className=" mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 p-2 rounded-lg">
              <FiPackage className="text-xl text-blue-600" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Inventory Management</h1>
              <p className="text-xs text-gray-500">Track and manage stock levels</p>
            </div>
          </div>
          <Button variant="success" onClick={() => setIsAddModalOpen(true)}>
            <FiPlus className="h-4 w-4 mr-1.5 inline" />
            <span className="text-sm">Add Stock</span>
          </Button>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <Table
          columns={columns}
          data={safeList}
          loading={loading}
          emptyMessage="No inventory items found"
          searchable={true}
          searchPlaceholder="Search by drug name or batch code..."
        />
      </div>

      {/* Add Stock Modal */}
      <InventoryAddModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} />

      {/* Edit Stock Modal */}
      <InventoryEditModal isOpen={isEditModalOpen} onClose={closeEditModal} item={selectedItem} />

      {/* View Details Modal */}
      <InventoryViewModal isOpen={isViewModalOpen} onClose={closeViewModal} item={selectedItem} />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, itemId: null })}
        onConfirm={handleDeleteStock}
        title="Remove Stock"
        message="Are you sure you want to remove this inventory item? This action cannot be undone."
        confirmText="Remove"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
}