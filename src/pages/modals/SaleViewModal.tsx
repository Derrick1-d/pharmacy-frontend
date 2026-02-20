import Modal from '../../components/common/Modal';
import { FiCalendar, FiCreditCard, FiDollarSign, FiPackage } from 'react-icons/fi';

interface SaleViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  sale: any;
}

export default function SaleViewModal({ isOpen, onClose, sale }: SaleViewModalProps) {
  if (!sale) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Sale Details" size="lg">
      <div className="space-y-6">
        {/* Sale Header Info */}
        <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-lg p-4 border border-green-200">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-medium text-gray-600 mb-1">Sale ID</p>
              <p className="text-sm font-semibold text-gray-900">#{sale.id.slice(0, 8)}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-600 mb-1">Date & Time</p>
              <p className="text-sm font-semibold text-gray-900 flex items-center gap-1">
                <FiCalendar className="text-green-600" />
                {new Date(sale.saleDate).toLocaleString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-600 mb-1">Payment Method</p>
              <p className="text-sm font-semibold text-gray-900 flex items-center gap-1 capitalize">
                <FiCreditCard className="text-green-600" />
                {sale.paymentMethod.replace('_', ' ')}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-600 mb-1">Total Amount</p>
              <p className="text-xl font-bold text-green-600 flex items-center gap-1">
                <FiDollarSign />
                ${Number(sale.totalAmount).toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        {/* Items Table */}
        <div>
          <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <FiPackage className="text-green-600" />
            Sale Items
          </h3>
          
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                    Drug
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                    Batch Code
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">
                    Quantity
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">
                    Unit Price
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">
                    Subtotal
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {sale.items?.map((item: any) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-900">
                      <div>
                        <p className="font-medium">{item.drug?.name}</p>
                        <p className="text-xs text-gray-500">
                          {item.drug?.dosageForm} - {item.drug?.strength}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      <code className="bg-gray-100 px-2 py-1 rounded text-xs">
                        {item.batchCode || 'N/A'}
                      </code>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900 text-right font-medium">
                      {item.quantity}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900 text-right">
                      ${Number(item.unitPrice).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900 text-right font-semibold">
                      ${Number(item.subtotal).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-gray-50">
                <tr>
                  <td colSpan={4} className="px-4 py-3 text-sm font-semibold text-gray-900 text-right">
                    Total Amount:
                  </td>
                  <td className="px-4 py-3 text-lg font-bold text-green-600 text-right">
                    ${Number(sale.totalAmount).toFixed(2)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t">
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