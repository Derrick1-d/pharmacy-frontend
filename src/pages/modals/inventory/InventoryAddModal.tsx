import { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { createStock, fetchInventory } from '../../../features/inventory/inventorySlice';
import { useToast } from '../../../components/common/ToastProvider';
import Modal from '../../../components/common/Modal';
import { FiSearch } from 'react-icons/fi';

interface InventoryAddModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function InventoryAddModal({ isOpen, onClose }: InventoryAddModalProps) {
  const dispatch = useAppDispatch();
  const { showToast } = useToast();
  const drugs = useAppSelector((state) => state.drugs.list) || [];
  const inventory = useAppSelector((state) => state.inventory.list) || [];

  const [searchTerm, setSearchTerm] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [formData, setFormData] = useState({
    drugId: '',
    expiryDate: '',
    quantity: 0,
    costPrice: 0,
    batchCode: '',
  });

  const selectedDrug = drugs.find((d) => d.id === formData.drugId);

  // Auto-populate batch code when drug is selected
  useEffect(() => {
    if (selectedDrug?.batchCode) {
      setFormData(prev => ({ ...prev, batchCode: selectedDrug.batchCode }));
    } else {
      setFormData(prev => ({ ...prev, batchCode: '' }));
    }
  }, [selectedDrug]);

  // Filter drugs based on search
  const filteredDrugs = drugs.filter((drug) =>
    drug.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    drug.batchCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    drug.dosageForm?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Calculate total quantity for selected drug
  const getTotalQuantityForDrug = (drugId: string) => {
    if (!drugId) return 0;
    return inventory
      .filter((item) => item.drug?.id === drugId)
      .reduce((total, item) => total + (item.quantity || 0), 0);
  };

  const handleDrugSelect = (drug: any) => {
    setFormData({ ...formData, drugId: drug.id });
    setSearchTerm(drug.name);
    setShowDropdown(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.drugId) {
      showToast('error', 'Please select a drug');
      return;
    }
    if (!formData.batchCode) {
      showToast('error', 'Batch code is required');
      return;
    }
    if (!formData.expiryDate) {
      showToast('error', 'Please enter expiry date');
      return;
    }
    if (formData.quantity <= 0) {
      showToast('error', 'Quantity must be greater than 0');
      return;
    }
    if (formData.costPrice <= 0) {
      showToast('error', 'Cost price must be greater than 0');
      return;
    }

    try {
      await dispatch(createStock(formData)).unwrap();
      showToast('success', `Stock added successfully! Batch: ${formData.batchCode}`);
      dispatch(fetchInventory());
      handleClose();
    } catch (error: any) {
      showToast('error', error?.message || 'Failed to add stock');
      console.error('Add stock error:', error);
    }
  };

  const handleClose = () => {
    setFormData({
      drugId: '',
      expiryDate: '',
      quantity: 0,
      costPrice: 0,
      batchCode: '',
    });
    setSearchTerm('');
    setShowDropdown(false);
    onClose();
  };

  const profitMargin = selectedDrug && formData.costPrice > 0
    ? Number(selectedDrug.sellingPrice || 0) - formData.costPrice
    : 0;

  const profitPercentage = selectedDrug && selectedDrug.sellingPrice && formData.costPrice > 0
    ? ((profitMargin / selectedDrug.sellingPrice) * 100).toFixed(1)
    : 0;

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Add New Stock" size="large">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Drug Search with Dropdown */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Search & Select Drug <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setShowDropdown(true);
                }}
                onFocus={() => setShowDropdown(true)}
                placeholder="Search by drug name, batch code, or form..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              />
            </div>

            {/* Dropdown */}
            {showDropdown && filteredDrugs.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                {filteredDrugs.map((drug) => (
                  <div
                    key={drug.id}
                    onClick={() => handleDrugSelect(drug)}
                    className="px-4 py-3 hover:bg-green-50 cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="font-semibold text-sm text-gray-900">{drug.name}</p>
                        <p className="text-xs text-gray-500">
                          {drug.dosageForm} - {drug.strength}
                        </p>
                      </div>
                      <div className="text-right ml-4">
                        {drug.batchCode ? (
                          <code className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                            {drug.batchCode}
                          </code>
                        ) : (
                          <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded">
                            No Batch
                          </span>
                        )}
                        <p className="text-xs text-gray-500 mt-1">${Number(drug.sellingPrice).toFixed(2)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {showDropdown && searchTerm && filteredDrugs.length === 0 && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg p-4 text-center text-gray-500 text-sm">
                No drugs found matching "{searchTerm}"
              </div>
            )}
          </div>
        </div>

        {/* Drug Details Display */}
        {selectedDrug && (
          <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <span className="bg-green-500 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">✓</span>
              Selected Drug Details
            </h4>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-white rounded p-2">
                <span className="text-gray-600 text-xs">Drug Name:</span>
                <p className="font-medium">{selectedDrug.name}</p>
              </div>
              <div className="bg-white rounded p-2">
                <span className="text-gray-600 text-xs">Batch Code:</span>
                <p className={`font-medium ${selectedDrug.batchCode ? 'text-green-600' : 'text-red-600'}`}>
                  {selectedDrug.batchCode || 'NOT SET'}
                </p>
              </div>
              <div className="bg-white rounded p-2">
                <span className="text-gray-600 text-xs">Selling Price:</span>
                <p className="font-medium text-green-600">${Number(selectedDrug.sellingPrice || 0).toFixed(2)}</p>
              </div>
              <div className="bg-white rounded p-2">
                <span className="text-gray-600 text-xs">Current Stock:</span>
                <p className="font-medium">{getTotalQuantityForDrug(formData.drugId)} units</p>
              </div>
              <div className="bg-white rounded p-2">
                <span className="text-gray-600 text-xs">Form:</span>
                <p className="font-medium">{selectedDrug.dosageForm}</p>
              </div>
              <div className="bg-white rounded p-2">
                <span className="text-gray-600 text-xs">Strength:</span>
                <p className="font-medium">{selectedDrug.strength}</p>
              </div>
            </div>

            {!selectedDrug.batchCode && (
              <div className="mt-3 bg-yellow-50 border border-yellow-200 rounded p-3 text-xs text-yellow-800 flex items-start gap-2">
                <span className="text-lg">⚠️</span>
                <div>
                  <strong>Warning:</strong> This drug does not have a batch code. Please add one to the drug record before adding inventory.
                </div>
              </div>
            )}
          </div>
        )}

        {/* Batch Code (Read-only) */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Batch Code (from Drug)
          </label>
          <input
            type="text"
            value={formData.batchCode}
            readOnly
            placeholder="Select a drug to see batch code"
            className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg cursor-not-allowed"
          />
        </div>

        {/* Expiry Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Expiry Date <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            value={formData.expiryDate}
            onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
            required
          />
        </div>

        {/* Quantity and Cost Price */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Quantity <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={formData.quantity || ''}
              onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              min="1"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Cost Price (per unit) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              step="0.01"
              value={formData.costPrice || ''}
              onChange={(e) => setFormData({ ...formData, costPrice: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              min="0.01"
              required
            />
          </div>
        </div>

        {/* Profit Margin Indicator */}
        {selectedDrug && formData.costPrice > 0 && (
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600 mb-1">Profit Per Unit</p>
                <p className="text-xl font-bold text-blue-600">${profitMargin.toFixed(2)}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-600 mb-1">Profit Margin</p>
                <p className="text-xl font-bold text-indigo-600">{profitPercentage}%</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-600 mb-1">Total Profit ({formData.quantity} units)</p>
                <p className="text-xl font-bold text-green-600">${(profitMargin * formData.quantity).toFixed(2)}</p>
              </div>
            </div>
          </div>
        )}

        {/* Form Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!selectedDrug?.batchCode}
            className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors ${
              !selectedDrug?.batchCode
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-green-500 hover:bg-green-600'
            }`}
          >
            Add to Inventory
          </button>
        </div>
      </form>
    </Modal>
  );
}