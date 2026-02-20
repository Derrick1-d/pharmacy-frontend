import { useEffect, useState, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { fetchDrugs } from '../features/drugs/drugsSlice';
import { fetchInventory } from '../features/inventory/inventorySlice';
import { addSale, fetchSales } from '../features/sales/salesSlice';
import { useToast } from '../components/common/ToastProvider';
import { FiShoppingCart, FiPlus, FiMinus, FiTrash2, FiDollarSign, FiAlertTriangle, FiPrinter } from 'react-icons/fi';
import Table from '../components/common/Table';
import { getSalesDrugTableColumns } from './tables/salesDrugTableConfig.tsx';
import type { DrugForSale } from './tables/salesDrugTableConfig.tsx';
import ReceiptModal from './modals/ReceiptModal.tsx';

interface Inventory {
  id: string;
  expiryDate: string;
  quantity: number;
  costPrice: number;
  createdAt: string;
  drug: {
    id: string;
    name: string;
  };
}

interface CartItem {
  drugId: string;
  quantity: number;
}

interface CompletedSale {
  id: string;
  items: CartItem[];
  paymentMethod: string;
  totalAmount: number;
  saleDate: string;
}

export default function Sales() {
  const dispatch = useAppDispatch();
  const { showToast } = useToast();
  const drugs = useAppSelector((s) => s.drugs.list);
  const inventory = useAppSelector((s) => s.inventory.list) as Inventory[];
  const sales = useAppSelector((s) => s.sales.list);

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastSale, setLastSale] = useState<CompletedSale | null>(null);

  useEffect(() => {
    dispatch(fetchDrugs());
    dispatch(fetchInventory());
    dispatch(fetchSales());
  }, [dispatch]);

  // Get available stock for a drug from inventory
  const getAvailableStock = (drugId: string) => {
    const inventoryItems = inventory.filter((inv) => inv.drug.id === drugId);
    
    if (inventoryItems.length === 0) return 0;
    
    const totalStock = inventoryItems.reduce((sum, inv) => {
      return sum + Number(inv.quantity || 0);
    }, 0);
    
    return totalStock;
  };

  // Prepare drugs data with stock info
  const drugsWithStock: DrugForSale[] = drugs.map((drug) => ({
    ...drug,
    availableStock: getAvailableStock(drug.id),
  }));

  const addToCart = (drugId: string) => {
    const drug = drugs.find((d) => d.id === drugId);
    
    if (!drug) {
      showToast('error', 'Drug not found');
      return;
    }

    const availableStock = getAvailableStock(drugId);
    
    if (availableStock <= 0) {
      showToast('error', `${drug.name} is out of stock`);
      return;
    }

    const existingItem = cartItems.find((item) => item.drugId === drugId);
    const currentQuantity = existingItem ? existingItem.quantity : 0;

    if (currentQuantity >= availableStock) {
      showToast('warning', `Only ${availableStock} units available for ${drug.name}`);
      return;
    }
    
    if (existingItem) {
      setCartItems(
        cartItems.map((item) =>
          item.drugId === drugId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCartItems([...cartItems, { drugId, quantity: 1 }]);
    }
    showToast('success', 'Item added to cart');
  };

  const updateQuantity = (drugId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(drugId);
      return;
    }

    const availableStock = getAvailableStock(drugId);
    const drug = drugs.find((d) => d.id === drugId);

    if (newQuantity > availableStock) {
      showToast('warning', `Only ${availableStock} units available for ${drug?.name}`);
      return;
    }

    setCartItems(
      cartItems.map((item) =>
        item.drugId === drugId ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const removeFromCart = (drugId: string) => {
    setCartItems(cartItems.filter((item) => item.drugId !== drugId));
    showToast('info', 'Item removed from cart');
  };

  const calculateItemTotal = (drugId: string, quantity: number) => {
    const drug = drugs.find((d) => d.id === drugId);
    if (!drug) return 0;
    return Number(drug.sellingPrice) * quantity;
  };

  const calculateGrandTotal = () => {
    return cartItems.reduce((sum, item) => {
      return sum + calculateItemTotal(item.drugId, item.quantity);
    }, 0);
  };

  const validateCart = () => {
    for (const item of cartItems) {
      const availableStock = getAvailableStock(item.drugId);
      const drug = drugs.find((d) => d.id === item.drugId);
      
      if (availableStock < item.quantity) {
        showToast('error', `Insufficient stock for ${drug?.name}. Only ${availableStock} available.`);
        return false;
      }
    }
    return true;
  };

  const completeSale = async () => {
    if (cartItems.length === 0) {
      showToast('error', 'Cart is empty');
      return;
    }

    if (!validateCart()) {
      return;
    }

    try {
      const result = await dispatch(addSale({ items: cartItems, paymentMethod })).unwrap();
      showToast('success', 'Sale completed successfully!');
      
      // Store sale data for receipt
      setLastSale({
        id: result.id || Date.now().toString(),
        items: cartItems,
        paymentMethod,
        totalAmount: calculateGrandTotal(),
        saleDate: new Date().toISOString(),
      });
      
      // Reset cart
      setCartItems([]);
      setPaymentMethod('cash');
      
      // Show receipt
      setShowReceipt(true);
      
      // Refresh data
      dispatch(fetchSales());
      dispatch(fetchInventory());
    } catch (error: any) {
      showToast('error', error?.message || 'Failed to complete sale');
      console.error(error);
    }
  };

  const columns = getSalesDrugTableColumns({
    onAddToCart: addToCart,
    cartItems: cartItems,
  });

  return (
    <>
      <div className="flex gap-4 h-[calc(100vh-8rem)]">
        {/* Left Side - Drug Table */}
        <div className="flex-1 flex flex-col bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-3 border-b border-gray-200">
            <h2 className="text-base font-semibold text-gray-900">Available Drugs</h2>
            <p className="text-xs text-gray-500 mt-0.5">Click "Add" to add items to cart</p>
          </div>

          <div className="flex-1 overflow-hidden">
            <Table
              columns={columns}
              data={drugsWithStock}
              loading={false}
              emptyMessage="No drugs available"
              searchable={true}
              searchPlaceholder="Search drugs..."
            />
          </div>
        </div>

        {/* Right Side - Cart */}
        <div className="w-96 flex flex-col bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-gradient-to-b from-gray-900 to-black p-3 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FiShoppingCart className="text-xl" />
                <h2 className="text-base font-semibold">Shopping Cart</h2>
              </div>
              <span className="bg-white text-green-600 px-2.5 py-1 rounded-full text-xs font-bold">
                {cartItems.length} items
              </span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3">
            {cartItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-400">
                <FiShoppingCart className="text-5xl mb-3" />
                <p className="text-center text-sm">Your cart is empty<br />Add items to get started</p>
              </div>
            ) : (
              <div className="space-y-2">
                {cartItems.map((item) => {
                  const drug = drugs.find((d) => d.id === item.drugId);
                  if (!drug) return null;

                  const availableStock = getAvailableStock(item.drugId);
                  const isNearLimit = item.quantity >= availableStock;

                  return (
                    <div
                      key={item.drugId}
                      className={`border rounded-lg p-2 transition-colors ${
                        isNearLimit ? 'border-orange-300 bg-orange-50' : 'border-gray-200 hover:border-green-300'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <h4 className="font-semibold text-sm text-gray-900">{drug.name}</h4>
                          <p className="text-xs text-gray-500">{drug.strength}</p>
                          <p className="text-xs font-semibold text-green-600 mt-1">
                            ${Number(drug.sellingPrice).toFixed(2)} × {item.quantity}
                          </p>
                          {isNearLimit && (
                            <p className="text-xs text-orange-600 mt-1 flex items-center gap-1">
                              <FiAlertTriangle />
                              Max available: {availableStock}
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() => removeFromCart(item.drugId)}
                          className="text-red-500 hover:bg-red-50 p-1 rounded transition-colors"
                        >
                          <FiTrash2 className="text-sm" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5">
                          <button
                            onClick={() => updateQuantity(item.drugId, item.quantity - 1)}
                            className="bg-white hover:bg-gray-50 p-1 rounded transition-colors"
                          >
                            <FiMinus className="text-xs" />
                          </button>
                          <span className="px-2 font-semibold text-xs">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.drugId, item.quantity + 1)}
                            disabled={item.quantity >= availableStock}
                            className={`p-1 rounded transition-colors ${
                              item.quantity >= availableStock
                                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                : 'bg-white hover:bg-gray-50'
                            }`}
                          >
                            <FiPlus className="text-xs" />
                          </button>
                        </div>
                        <p className="font-bold text-sm text-gray-900">
                          ${calculateItemTotal(item.drugId, item.quantity).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {cartItems.length > 0 && (
            <div className="border-t border-gray-200 p-3 space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                >
                  <option value="cash">Cash</option>
                  <option value="card">Card</option>
                  <option value="mobile_money">Mobile Money</option>
                  <option value="insurance">Insurance</option>
                </select>
              </div>

              <div className="bg-gray-50 rounded-lg p-2">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-gray-600">Subtotal:</span>
                  <span className="font-semibold text-sm text-gray-900">
                    ${calculateGrandTotal().toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-gray-200">
                  <span className="font-bold text-sm text-gray-900">Total:</span>
                  <span className="text-xl font-bold text-green-600">
                    ${calculateGrandTotal().toFixed(2)}
                  </span>
                </div>
              </div>

              <button
                onClick={completeSale}
                className="w-full bg-gradient-to-b from-gray-900 to-black text-white py-2.5 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-lg text-sm"
              >
                <FiDollarSign className="text-lg" />
                Complete Sale
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Receipt Modal */}
      {lastSale && (
        <ReceiptModal
          isOpen={showReceipt}
          onClose={() => setShowReceipt(false)}
          sale={lastSale}
          drugs={drugs}
        />
      )}
    </>
  );
}