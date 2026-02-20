import { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { updateStock, fetchInventory } from '../../../features/inventory/inventorySlice';
import { useToast } from '../../../components/common/ToastProvider';
import Modal from '../../../components/common/Modal';
import type { InventoryItem } from '../../tables/inventory/inventoryTableConfig';

interface InventoryEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: InventoryItem | null;
}

export default function InventoryEditModal({ isOpen, onClose, item }: InventoryEditModalProps) {
  const dispatch = useAppDispatch();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    expiryDate: '',
    quantity: 0,
    costPrice: 0,
  });

  useEffect(() => {
    if (item) {
      setFormData({
        expiryDate: item.expiryDate ? item.expiryDate.split('T')[0] : '',
        quantity: item.quantity,
        costPrice: item.costPrice,
      });
    }
  }, [item]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!item) return;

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
      await dispatch(updateStock({ 
        id: item.id, 
        ...formData 
      })).unwrap();
      showToast('success', 'Inventory updated successfully');
      dispatch(fetchInventory());
      onClose();
    } catch (error: any) {
      showToast('error', error?.message || 'Failed to update inventory');
      console.error('Update error:', error);
    }
  };

  if (!item) return null;

  const profitMargin = Number(item.drug?.sellingPrice || 0) - formData.costPrice;
  const profitPercentage = item.drug?.sellingPrice && formData.costPrice > 0
    ? ((profitMargin / item.drug.sellingPrice) * 100).toFixed(1)
    : 0;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Inventory">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Drug Info (Read-only) */}
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
          <h4 className="text-sm font-semibold text-gray-900 mb-2">Drug Details</h4>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-gray-600">Drug:</span>
              <span className="ml-2 font-medium">{item.drug?.name}</span>
            </div>
            <div>
              <span className="text-gray-600">Batch:</span>
              <code className="ml-2 bg-gray-200 px-2 py-0.5 rounded text-xs">{item.batchCode}</code>
            </div>
            <div>
              <span className="text-gray-600">Selling Price:</span>
              <span className="ml-2 font-medium">${Number(item.drug?.sellingPrice || 0).toFixed(2)}</span>
            </div>
            <div>
              <span className="text-gray-600">Added:</span>
              <span className="ml-2 font-medium">{new Date(item.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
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
              Cost Price <span className="text-red-500">*</span>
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
        {formData.costPrice > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="text-sm">
              <strong>Profit Margin:</strong> ${profitMargin.toFixed(2)} per unit
              <span className="ml-2 text-gray-600">({profitPercentage}%)</span>
            </div>
          </div>
        )}

        {/* Form Actions */}
        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium text-white bg-green-500 hover:bg-green-600 rounded-lg transition-colors"
          >
            Save Changes
          </button>
        </div>
      </form>
    </Modal>
  );
}