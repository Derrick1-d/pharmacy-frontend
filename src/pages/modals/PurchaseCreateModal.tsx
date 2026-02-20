import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { createPurchase, fetchPurchases } from '../../features/purchases/purchasesSlice';
import { useToast } from '../../components/common/ToastProvider';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import { FiPlus, FiTrash2, FiShoppingBag } from 'react-icons/fi';

interface PurchaseCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PurchaseCreateModal({ isOpen, onClose }: PurchaseCreateModalProps) {
  const dispatch = useAppDispatch();
  const { showToast } = useToast();
  const suppliers = useAppSelector((s) => s.suppliers.list);
  const drugs = useAppSelector((s) => s.drugs.list);

  const [supplierId, setSupplierId] = useState('');
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const resetForm = () => {
    setSupplierId('');
    setItems([]);
    setErrors({});
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const addItem = () => {
    setItems([...items, { drugId: '', batchCode: '', expiryDate: '', quantity: 0, unitCost: 0 }]);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, field: string, value: any) => {
    const copy = [...items];
    copy[index][field] = value;
    if (field === 'drugId') {
      const selectedDrug = drugs.find((d) => d.id === value);
      copy[index]['batchCode'] = selectedDrug?.batchCode || '';
    }
    setItems(copy);
  };

  const calculateTotal = () => items.reduce((sum, item) => sum + item.quantity * item.unitCost, 0);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!supplierId) newErrors.supplierId = 'Please select a supplier';
    if (items.length === 0) newErrors.items = 'Please add at least one item';
    items.forEach((item, i) => {
      if (!item.drugId) newErrors[`item_${i}_drug`] = 'Select a drug';
      if (!item.batchCode) newErrors[`item_${i}_batch`] = 'Batch code required';
      if (!item.expiryDate) newErrors[`item_${i}_expiry`] = 'Expiry date required';
      if (item.quantity <= 0) newErrors[`item_${i}_qty`] = 'Quantity must be > 0';
      if (item.unitCost <= 0) newErrors[`item_${i}_cost`] = 'Cost must be > 0';
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await dispatch(createPurchase({ supplierId, items })).unwrap();
      dispatch(fetchPurchases());
      showToast('success', 'Purchase order created successfully');
      handleClose();
    } catch (error: any) {
      showToast('error', error?.message || 'Failed to create purchase');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="New Purchase Order" size="xl">
      <div className="space-y-5">
        {/* Supplier */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Supplier *</label>
          <select
            value={supplierId}
            onChange={(e) => setSupplierId(e.target.value)}
            className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 ${
              errors.supplierId ? 'border-red-400' : 'border-gray-300'
            }`}
          >
            <option value="">-- Select Supplier --</option>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          {errors.supplierId && <p className="text-red-500 text-xs mt-1">{errors.supplierId}</p>}
        </div>

        {/* Items Section */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-800">Order Items</h3>
            <Button variant="success" onClick={addItem}>
              <FiPlus className="inline mr-1 h-4 w-4" />
              Add Item
            </Button>
          </div>

          {errors.items && <p className="text-red-500 text-xs mb-2">{errors.items}</p>}

          {items.length === 0 ? (
            <div className="border-2 border-dashed border-gray-200 rounded-lg py-8 text-center">
              <FiShoppingBag className="mx-auto text-3xl text-gray-300 mb-2" />
              <p className="text-sm text-gray-400">No items added yet. Click "Add Item" to start.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item, i) => {
                const selectedDrug = drugs.find((d) => d.id === item.drugId);
                const hasBatchCode = selectedDrug?.batchCode;

                return (
                  <div key={i} className={`border rounded-lg p-3 ${!hasBatchCode && item.drugId ? 'border-yellow-300 bg-yellow-50' : 'border-gray-200 bg-gray-50'}`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-gray-600">Item #{i + 1}</span>
                      <button onClick={() => removeItem(i)} className="text-red-500 hover:text-red-700 transition-colors">
                        <FiTrash2 className="text-sm" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mb-2">
                      {/* Drug */}
                      <div className="col-span-2">
                        <label className="text-xs text-gray-600 mb-0.5 block">Drug *</label>
                        <select
                          value={item.drugId}
                          onChange={(e) => updateItem(i, 'drugId', e.target.value)}
                          className={`w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-green-500 ${
                            errors[`item_${i}_drug`] ? 'border-red-400' : 'border-gray-300'
                          }`}
                        >
                          <option value="">-- Select Drug --</option>
                          {drugs.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name} ({d.strength}) {d.batchCode ? `[${d.batchCode}]` : '[No Batch]'}
                            </option>
                          ))}
                        </select>
                        {!hasBatchCode && item.drugId && (
                          <p className="text-yellow-700 text-xs mt-0.5">⚠️ This drug has no batch code</p>
                        )}
                      </div>

                      {/* Batch Code */}
                      <div>
                        <label className="text-xs text-gray-600 mb-0.5 block">Batch Code</label>
                        <input
                          type="text"
                          value={item.batchCode}
                          readOnly
                          placeholder="Auto from drug"
                          className="w-full border border-gray-200 rounded px-2 py-1.5 text-sm bg-gray-100 cursor-not-allowed font-medium"
                        />
                        {errors[`item_${i}_batch`] && <p className="text-red-500 text-xs mt-0.5">{errors[`item_${i}_batch`]}</p>}
                      </div>

                      {/* Expiry Date */}
                      <div>
                        <label className="text-xs text-gray-600 mb-0.5 block">Expiry Date *</label>
                        <input
                          type="date"
                          value={item.expiryDate}
                          onChange={(e) => updateItem(i, 'expiryDate', e.target.value)}
                          className={`w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-green-500 ${
                            errors[`item_${i}_expiry`] ? 'border-red-400' : 'border-gray-300'
                          }`}
                        />
                        {errors[`item_${i}_expiry`] && <p className="text-red-500 text-xs mt-0.5">{errors[`item_${i}_expiry`]}</p>}
                      </div>

                      {/* Quantity */}
                      <div>
                        <label className="text-xs text-gray-600 mb-0.5 block">Quantity *</label>
                        <input
                          type="number"
                          value={item.quantity || ''}
                          placeholder="0"
                          min="1"
                          onChange={(e) => updateItem(i, 'quantity', Number(e.target.value))}
                          className={`w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-green-500 ${
                            errors[`item_${i}_qty`] ? 'border-red-400' : 'border-gray-300'
                          }`}
                        />
                        {errors[`item_${i}_qty`] && <p className="text-red-500 text-xs mt-0.5">{errors[`item_${i}_qty`]}</p>}
                      </div>

                      {/* Unit Cost */}
                      <div>
                        <label className="text-xs text-gray-600 mb-0.5 block">Unit Cost ($) *</label>
                        <input
                          type="number"
                          value={item.unitCost || ''}
                          placeholder="0.00"
                          min="0"
                          step="0.01"
                          onChange={(e) => updateItem(i, 'unitCost', Number(e.target.value))}
                          className={`w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-green-500 ${
                            errors[`item_${i}_cost`] ? 'border-red-400' : 'border-gray-300'
                          }`}
                        />
                        {errors[`item_${i}_cost`] && <p className="text-red-500 text-xs mt-0.5">{errors[`item_${i}_cost`]}</p>}
                      </div>
                    </div>

                    {/* Item Total */}
                    <div className="flex justify-end">
                      <span className="text-xs text-gray-500">Subtotal: </span>
                      <span className="text-xs font-bold text-green-600 ml-1">
                        ${(item.quantity * item.unitCost).toFixed(2)}
                      </span>
                    </div>
                  </div>
                );
              })}

              {/* Grand Total */}
              <div className="bg-green-50 border border-green-200 rounded-lg p-3 flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-700">Grand Total</span>
                <span className="text-xl font-bold text-green-600">${calculateTotal().toFixed(2)}</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer Buttons */}
        <div className="flex justify-end gap-3 pt-2 border-t">
          <Button variant="secondary" onClick={handleClose} disabled={loading}>Cancel</Button>
          <Button variant="success" onClick={handleSubmit} disabled={loading || items.length === 0}>
            {loading ? 'Saving...' : 'Save Purchase Order'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}