import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { fetchDrugs, removeDrug } from '../features/drugs/drugsSlice';
import { getInventory } from '../api/inventory.api';
import Button from '../components/common/Button.tsx';
import Table from '../components/common/Table.tsx';
import ConfirmDialog from '../components/common/ConfirmDialog.tsx';
import { useToast } from '../components/common/ToastProvider.tsx';
import DrugCreateModal from './modals/DrugCreateModal';
import DrugEditModal from './modals/DrugEditModal';
import DrugViewModal from './modals/DrugViewModal';
import { getDrugTableColumns } from './tables/drugTableConfig';
import type { Drug } from './tables/drugTableConfig';
import { FiPackage, FiPlus, FiAlertTriangle } from 'react-icons/fi';

export default function Drugs() {
  const dispatch = useAppDispatch();
  const { list, loading } = useAppSelector((state) => state.drugs);
  const { showToast } = useToast();

  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedDrug, setSelectedDrug] = useState<Drug | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ 
    isOpen: boolean; 
    drugId: string | null;
    inventoryCount: number;
  }>({
    isOpen: false,
    drugId: null,
    inventoryCount: 0,
  });

  useEffect(() => {
    dispatch(fetchDrugs());
  }, [dispatch]);

  const openEditModal = (drug: Drug) => {
    setSelectedDrug(drug);
    setIsEditModalOpen(true);
  };

  const openViewModal = (drug: Drug) => {
    setSelectedDrug(drug);
    setIsViewModalOpen(true);
  };

  const closeViewModal = () => {
    setIsViewModalOpen(false);
    setSelectedDrug(null);
  };

  const openDeleteConfirm = async (drugId: string) => {
    try {
      // Check how many inventory items exist for this drug
      const response = await getInventory();
      const drugInventory = response.data.filter((inv: any) => inv.drug?.id === drugId);
      
      setDeleteConfirm({ 
        isOpen: true, 
        drugId,
        inventoryCount: drugInventory.length 
      });
    } catch (error) {
      console.error('Error checking inventory:', error);
      setDeleteConfirm({ 
        isOpen: true, 
        drugId,
        inventoryCount: 0 
      });
    }
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setSelectedDrug(null);
  };

  const handleDeleteDrug = async () => {
    if (!deleteConfirm.drugId) return;

    try {
      await dispatch(removeDrug(deleteConfirm.drugId)).unwrap();
      showToast('success', 'Drug and related inventory deleted successfully');
      setDeleteConfirm({ isOpen: false, drugId: null, inventoryCount: 0 });
    } catch (error: any) {
      console.error('Delete error:', error);
      
      const errorMessage = error?.message || 
                          error?.response?.data?.message || 
                          'Failed to delete drug';
      
      showToast('error', errorMessage);
      setDeleteConfirm({ isOpen: false, drugId: null, inventoryCount: 0 });
    }
  };

  const columns = getDrugTableColumns({
    onView: openViewModal,
    onEdit: openEditModal,
    onDelete: openDeleteConfirm,
  });

  const deleteMessage = deleteConfirm.inventoryCount > 0
    ? `This drug has ${deleteConfirm.inventoryCount} inventory record(s). Deleting this drug will also delete all its inventory records. This action cannot be undone.`
    : 'Are you sure you want to delete this drug? This action cannot be undone.';

  return (
    <div>
      {/* Header Card */}
      <div className=" mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-green-100 p-2 rounded-lg">
              <FiPackage className="text-xl text-green-600" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Drug Inventory</h1>
              <p className="text-xs text-gray-500">Manage your pharmaceutical inventory</p>
            </div>
          </div>
          <Button variant="success" onClick={() => setIsAddModalOpen(true)}>
            <FiPlus className="h-4 w-4 mr-1.5 inline" />
            <span className="text-sm">Add Drug</span>
          </Button>
        </div>
      </div>

      {/* Table Card */}
      <div className="rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <Table columns={columns} data={list} loading={loading} emptyMessage="No drugs in inventory" />
      </div>

      {/* Add Drug Modal */}
      <DrugCreateModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} />

      {/* Edit Drug Modal */}
      <DrugEditModal isOpen={isEditModalOpen} onClose={closeEditModal} drug={selectedDrug} />

      {/* View Drug Modal */}
      <DrugViewModal isOpen={isViewModalOpen} onClose={closeViewModal} drug={selectedDrug} />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, drugId: null, inventoryCount: 0 })}
        onConfirm={handleDeleteDrug}
        title={
          <div className="flex items-center gap-2">
            {deleteConfirm.inventoryCount > 0 && <FiAlertTriangle className="text-red-600" />}
            <span>Delete Drug</span>
          </div>
        }
        message={deleteMessage}
        confirmText="Delete All"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
}