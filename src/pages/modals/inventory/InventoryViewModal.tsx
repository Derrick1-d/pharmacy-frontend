import Modal from '../../../components/common/Modal';
import type { InventoryItem } from '../../tables/inventory/inventoryTableConfig';

interface InventoryViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: InventoryItem | null;
}

export default function InventoryViewModal({ isOpen, onClose, item }: InventoryViewModalProps) {
  if (!item) return null;

  const profitMargin = Number(item.drug?.sellingPrice || 0) - Number(item.costPrice || 0);
  const profitPercentage = item.drug?.sellingPrice
    ? ((profitMargin / item.drug.sellingPrice) * 100).toFixed(1)
    : 0;

  const isExpired = new Date(item.expiryDate) < new Date();
  const isExpiringSoon = () => {
    const expiry = new Date(item.expiryDate);
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    return expiry <= thirtyDaysFromNow && expiry > new Date();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Inventory Details">
      <div className="space-y-4">
        {/* Drug Information */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">Drug Information</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs text-gray-600">Drug Name</p>
              <p className="text-sm font-medium text-gray-900">{item.drug?.name || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-600">Dosage Form</p>
              <p className="text-sm font-medium text-gray-900">{item.drug?.dosageForm || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-600">Strength</p>
              <p className="text-sm font-medium text-gray-900">{item.drug?.strength || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-600">Batch Code</p>
              <code className="text-sm font-medium bg-gray-200 px-2 py-1 rounded">{item.batchCode || 'N/A'}</code>
            </div>
          </div>
        </div>

        {/* Stock Information */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">Stock Information</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs text-gray-600">Quantity</p>
              <p className="text-sm font-medium text-gray-900">{item.quantity} units</p>
            </div>
            <div>
              <p className="text-xs text-gray-600">Expiry Date</p>
              <p className={`text-sm font-medium ${isExpired ? 'text-red-600' : isExpiringSoon() ? 'text-orange-600' : 'text-gray-900'}`}>
                {new Date(item.expiryDate).toLocaleDateString()}
                {isExpired && ' (Expired)'}
                {!isExpired && isExpiringSoon() && ' (Expiring Soon)'}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-600">Date Added</p>
              <p className="text-sm font-medium text-gray-900">
                {new Date(item.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>

        {/* Pricing Information */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">Pricing Information</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs text-gray-600">Cost Price</p>
              <p className="text-sm font-medium text-gray-900">${Number(item.costPrice).toFixed(2)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-600">Selling Price</p>
              <p className="text-sm font-medium text-green-600">${Number(item.drug?.sellingPrice || 0).toFixed(2)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-600">Profit Margin</p>
              <p className="text-sm font-medium text-gray-900">
                ${profitMargin.toFixed(2)} ({profitPercentage}%)
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-600">Total Value</p>
              <p className="text-sm font-medium text-gray-900">
                ${(Number(item.costPrice) * item.quantity).toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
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