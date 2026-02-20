import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import type { Purchase } from '../tables/purchaseTableConfig';
import { FiCalendar, FiPackage, FiTag, FiTruck } from 'react-icons/fi';

interface PurchaseViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  purchase: Purchase | null;
}

export default function PurchaseViewModal({ isOpen, onClose, purchase }: PurchaseViewModalProps) {
  if (!purchase) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Purchase Order Details" size="xl">
      <div className="space-y-5">
        {/* Header Info */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-blue-50 border border-blue-100 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <FiTruck className="text-blue-500 text-sm" />
              <span className="text-xs text-blue-600 font-medium">Supplier</span>
            </div>
            <p className="font-semibold text-gray-900 text-sm">{purchase.supplier?.name || 'N/A'}</p>
          </div>

          <div className="bg-green-50 border border-green-100 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <FiCalendar className="text-green-500 text-sm" />
              <span className="text-xs text-green-600 font-medium">Purchase Date</span>
            </div>
            <p className="font-semibold text-gray-900 text-sm">
              {new Date(purchase.purchaseDate || purchase.createdAt || '').toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>
        </div>

        {/* Items Table */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <FiPackage className="text-gray-600" />
            <h3 className="text-sm font-semibold text-gray-900">
              Order Items ({purchase.items?.length || 0})
            </h3>
          </div>

          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left px-3 py-2 text-xs font-semibold text-gray-600">Drug</th>
                  <th className="text-left px-3 py-2 text-xs font-semibold text-gray-600">Batch Code</th>
                  <th className="text-left px-3 py-2 text-xs font-semibold text-gray-600">Expiry</th>
                  <th className="text-right px-3 py-2 text-xs font-semibold text-gray-600">Qty</th>
                  <th className="text-right px-3 py-2 text-xs font-semibold text-gray-600">Unit Cost</th>
                  <th className="text-right px-3 py-2 text-xs font-semibold text-gray-600">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {purchase.items?.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-3 py-2 font-medium text-gray-900">{item.drug?.name || 'N/A'}</td>
                    <td className="px-3 py-2">
                      <code className="bg-gray-100 px-2 py-0.5 rounded text-xs font-bold">
                        {item.drug?.batchCode || item.inventory?.batchCode || item.batchCode || 'N/A'}
                      </code>
                    </td>
                    <td className="px-3 py-2 text-gray-600">
                      {item.expiryDate ? new Date(item.expiryDate).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="px-3 py-2 text-right font-medium">{item.quantity}</td>
                    <td className="px-3 py-2 text-right text-gray-600">${Number(item.unitCost).toFixed(2)}</td>
                    <td className="px-3 py-2 text-right font-bold text-green-600">
                      ${(item.quantity * Number(item.unitCost)).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-green-50 border-t-2 border-green-200">
                <tr>
                  <td colSpan={5} className="px-3 py-2 text-right font-semibold text-gray-700">Grand Total</td>
                  <td className="px-3 py-2 text-right font-bold text-green-600 text-base">
                    ${Number(purchase.totalAmount || 0).toFixed(2)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end pt-2 border-t">
          <Button variant="secondary" onClick={onClose}>Close</Button>
        </div>
      </div>
    </Modal>
  );
}