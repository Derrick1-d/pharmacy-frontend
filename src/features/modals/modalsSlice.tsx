import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface ModalsState {
  // Sales modals
  showSalesReceipt: boolean;
  lastSaleData: any | null;
  
  // Drug modals
  isAddDrugModalOpen: boolean;
  isEditDrugModalOpen: boolean;
  isViewDrugModalOpen: boolean;
  selectedDrugId: string | null;
  
  // Supplier modals
  isAddSupplierModalOpen: boolean;
  isEditSupplierModalOpen: boolean;
  isViewSupplierModalOpen: boolean;
  selectedSupplierId: string | null;
  
  // Generic
  deleteConfirm: {
    isOpen: boolean;
    entityType: string | null;
    entityId: string | null;
  };
}

const initialState: ModalsState = {
  showSalesReceipt: false,
  lastSaleData: null,
  isAddDrugModalOpen: false,
  isEditDrugModalOpen: false,
  isViewDrugModalOpen: false,
  selectedDrugId: null,
  isAddSupplierModalOpen: false,
  isEditSupplierModalOpen: false,
  isViewSupplierModalOpen: false,
  selectedSupplierId: null,
  deleteConfirm: {
    isOpen: false,
    entityType: null,
    entityId: null,
  },
};

const modalsSlice = createSlice({
  name: 'modals',
  initialState,
  reducers: {
    // Sales Receipt
    openSalesReceipt: (state, action: PayloadAction<any>) => {
      state.showSalesReceipt = true;
      state.lastSaleData = action.payload;
    },
    closeSalesReceipt: (state) => {
      state.showSalesReceipt = false;
      state.lastSaleData = null;
    },
    
    // Drug modals
    openAddDrugModal: (state) => {
      state.isAddDrugModalOpen = true;
    },
    closeAddDrugModal: (state) => {
      state.isAddDrugModalOpen = false;
    },
    openEditDrugModal: (state, action: PayloadAction<string>) => {
      state.isEditDrugModalOpen = true;
      state.selectedDrugId = action.payload;
    },
    closeEditDrugModal: (state) => {
      state.isEditDrugModalOpen = false;
      state.selectedDrugId = null;
    },
    openViewDrugModal: (state, action: PayloadAction<string>) => {
      state.isViewDrugModalOpen = true;
      state.selectedDrugId = action.payload;
    },
    closeViewDrugModal: (state) => {
      state.isViewDrugModalOpen = false;
      state.selectedDrugId = null;
    },
    
    // Supplier modals
    openAddSupplierModal: (state) => {
      state.isAddSupplierModalOpen = true;
    },
    closeAddSupplierModal: (state) => {
      state.isAddSupplierModalOpen = false;
    },
    openEditSupplierModal: (state, action: PayloadAction<string>) => {
      state.isEditSupplierModalOpen = true;
      state.selectedSupplierId = action.payload;
    },
    closeEditSupplierModal: (state) => {
      state.isEditSupplierModalOpen = false;
      state.selectedSupplierId = null;
    },
    openViewSupplierModal: (state, action: PayloadAction<string>) => {
      state.isViewSupplierModalOpen = true;
      state.selectedSupplierId = action.payload;
    },
    closeViewSupplierModal: (state) => {
      state.isViewSupplierModalOpen = false;
      state.selectedSupplierId = null;
    },
    
    // Delete confirmation
    openDeleteConfirm: (state, action: PayloadAction<{ entityType: string; entityId: string }>) => {
      state.deleteConfirm = {
        isOpen: true,
        entityType: action.payload.entityType,
        entityId: action.payload.entityId,
      };
    },
    closeDeleteConfirm: (state) => {
      state.deleteConfirm = {
        isOpen: false,
        entityType: null,
        entityId: null,
      };
    },
    
    // Reset all modals (useful on logout)
    resetModals: () => initialState,
  },
});

export const {
  openSalesReceipt,
  closeSalesReceipt,
  openAddDrugModal,
  closeAddDrugModal,
  openEditDrugModal,
  closeEditDrugModal,
  openViewDrugModal,
  closeViewDrugModal,
  openAddSupplierModal,
  closeAddSupplierModal,
  openEditSupplierModal,
  closeEditSupplierModal,
  openViewSupplierModal,
  closeViewSupplierModal,
  openDeleteConfirm,
  closeDeleteConfirm,
  resetModals,
} = modalsSlice.actions;

export default modalsSlice.reducer;