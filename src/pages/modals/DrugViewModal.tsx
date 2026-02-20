import Modal from "../../components/common/Modal";
import {
  Pill,
  BadgeDollarSign,
  Package,
  AlertTriangle,
  CalendarDays,
  Layers,
  Barcode,
  TrendingDown,
  Info,
} from "lucide-react";

interface Drug {
  id: string;
  name: string;
  dosageForm: string;
  strength: string;
  batchCode: string;
  quantity: number;
  sellingPrice: string | number;
  reorderLevel: number;
  expiryDate: string;
  manufacturer?: string;
  category?: string;
  description?: string;
}

interface DrugViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  drug: Drug | null;
}

export default function DrugViewModal({
  isOpen,
  onClose,
  drug,
}: DrugViewModalProps) {
  if (!drug) return null;

  const isExpired = new Date(drug.expiryDate) < new Date();
  const isLowStock = drug.quantity <= drug.reorderLevel;
  const isOutOfStock = drug.quantity === 0;
  
  // Calculate days until expiry
  const daysUntilExpiry = Math.ceil(
    (new Date(drug.expiryDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  );
  const isExpiringSoon = daysUntilExpiry > 0 && daysUntilExpiry <= 30;

  // Safe price formatting
  const formatPrice = (price: string | number) => {
    const numPrice = typeof price === 'number' ? price : parseFloat(price || '0');
    return numPrice.toFixed(2);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Drug Details">
      <div className="space-y-6">
        {/* Header Card */}
        <div className="bg-green-600 text-white rounded-2xl p-6 shadow-lg">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4">
              <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
                <Pill size={32} strokeWidth={2} />
              </div>
              <div>
                <p className="text-sm opacity-90 font-medium">Drug Name</p>
                <h2 className="text-3xl font-bold mt-1 mb-2">{drug.name}</h2>
                <div className="flex items-center gap-2 text-sm opacity-90">
                  <Layers size={16} />
                  <span>{drug.dosageForm}</span>
                  <span className="mx-1">•</span>
                  <span>{drug.strength}</span>
                </div>
              </div>
            </div>

            {/* Stock Status Badge */}
            <div className="flex flex-col gap-2 items-end">
              <span
                className={`px-4 py-2 rounded-full text-xs font-bold shadow-md
                  ${
                    isOutOfStock
                      ? "bg-red-500 text-white"
                      : isLowStock
                      ? "bg-yellow-400 text-yellow-900"
                      : "bg-white text-green-700"
                  }`}
              >
                {isOutOfStock
                  ? "OUT OF STOCK"
                  : isLowStock
                  ? "LOW STOCK"
                  : "IN STOCK"}
              </span>
              {isExpired && (
                <span className="px-4 py-2 rounded-full text-xs font-bold bg-red-500 text-white shadow-md">
                  EXPIRED
                </span>
              )}
              {isExpiringSoon && !isExpired && (
                <span className="px-4 py-2 rounded-full text-xs font-bold bg-orange-500 text-white shadow-md">
                  EXPIRING SOON
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Alert Messages */}
        {(isOutOfStock || isLowStock || isExpired || isExpiringSoon) && (
          <div className="space-y-2">
            {isOutOfStock && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg flex items-start gap-3">
                <AlertTriangle className="text-red-500 mt-0.5" size={20} />
                <div>
                  <p className="font-semibold text-red-900">Out of Stock</p>
                  <p className="text-sm text-red-700">This drug is currently unavailable. Please reorder immediately.</p>
                </div>
              </div>
            )}
            {isLowStock && !isOutOfStock && (
              <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-lg flex items-start gap-3">
                <AlertTriangle className="text-yellow-600 mt-0.5" size={20} />
                <div>
                  <p className="font-semibold text-yellow-900">Low Stock Alert</p>
                  <p className="text-sm text-yellow-700">
                    Quantity ({drug.quantity}) is at or below reorder level ({drug.reorderLevel}).
                  </p>
                </div>
              </div>
            )}
            {isExpired && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg flex items-start gap-3">
                <CalendarDays className="text-red-500 mt-0.5" size={20} />
                <div>
                  <p className="font-semibold text-red-900">Expired Product</p>
                  <p className="text-sm text-red-700">
                    This drug expired on {new Date(drug.expiryDate).toLocaleDateString()}. Do not dispense.
                  </p>
                </div>
              </div>
            )}
            {isExpiringSoon && !isExpired && (
              <div className="bg-orange-50 border-l-4 border-orange-500 p-4 rounded-lg flex items-start gap-3">
                <CalendarDays className="text-orange-600 mt-0.5" size={20} />
                <div>
                  <p className="font-semibold text-orange-900">Expiring Soon</p>
                  <p className="text-sm text-orange-700">
                    This drug will expire in {daysUntilExpiry} days. Consider prioritizing sales.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Information Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Batch Code */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2 text-gray-500 mb-3">
              <Barcode size={20} />
              <p className="text-xs uppercase font-semibold tracking-wide">Batch Code</p>
            </div>
            <p className="text-xl font-bold text-gray-900">{drug.batchCode}</p>
          </div>

          {/* Available Quantity */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2 text-gray-500 mb-3">
              <Package size={20} />
              <p className="text-xs uppercase font-semibold tracking-wide">Available Quantity</p>
            </div>
            <div className="flex items-baseline gap-2">
              <p className="text-xl font-bold text-gray-900">{drug.quantity}</p>
              <span className="text-sm text-gray-500">units</span>
            </div>
          </div>

          {/* Reorder Level */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2 text-gray-500 mb-3">
              <TrendingDown size={20} />
              <p className="text-xs uppercase font-semibold tracking-wide">Reorder Level</p>
            </div>
            <div className="flex items-baseline gap-2">
              <p className="text-xl font-bold text-gray-900">{drug.reorderLevel}</p>
              <span className="text-sm text-gray-500">units</span>
            </div>
          </div>

          {/* Expiry Date */}
          <div
            className={`rounded-xl shadow-sm border p-5 hover:shadow-md transition-shadow ${
              isExpired
                ? "bg-red-50 border-red-200"
                : isExpiringSoon
                ? "bg-orange-50 border-orange-200"
                : "bg-white border-gray-200"
            }`}
          >
            <div className="flex items-center gap-2 mb-3">
              <CalendarDays
                size={20}
                className={
                  isExpired
                    ? "text-red-600"
                    : isExpiringSoon
                    ? "text-orange-600"
                    : "text-gray-500"
                }
              />
              <p
                className={`text-xs uppercase font-semibold tracking-wide ${
                  isExpired
                    ? "text-red-600"
                    : isExpiringSoon
                    ? "text-orange-600"
                    : "text-gray-500"
                }`}
              >
                Expiry Date
              </p>
            </div>
            <p
              className={`text-xl font-bold ${
                isExpired
                  ? "text-red-700"
                  : isExpiringSoon
                  ? "text-orange-700"
                  : "text-gray-900"
              }`}
            >
              {new Date(drug.expiryDate).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </p>
            {!isExpired && daysUntilExpiry > 0 && (
              <p className="text-xs text-gray-600 mt-1">
                ({daysUntilExpiry} days remaining)
              </p>
            )}
          </div>

          {/* Selling Price - Full Width */}
          <div className="sm:col-span-2 bg-green-50 border-2 border-green-200 rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 text-green-700 mb-2">
                  <BadgeDollarSign size={22} />
                  <p className="text-sm uppercase font-semibold tracking-wide">Selling Price</p>
                </div>
                <p className="text-4xl font-bold text-green-900">
                  ${formatPrice(drug.sellingPrice)}
                </p>
                <p className="text-sm text-green-700 mt-1">per unit</p>
              </div>
              {drug.quantity > 0 && (
                <div className="text-right">
                  <p className="text-xs text-gray-600 uppercase tracking-wide mb-1">Total Value</p>
                  <p className="text-2xl font-bold text-gray-900">
                    ${(parseFloat(formatPrice(drug.sellingPrice)) * drug.quantity).toFixed(2)}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Optional Fields */}
        {(drug.manufacturer || drug.category || drug.description) && (
          <div className="bg-gray-50 rounded-xl p-5 space-y-3 border border-gray-200">
            <div className="flex items-center gap-2 text-gray-700 mb-3">
              <Info size={18} />
              <h3 className="font-semibold">Additional Information</h3>
            </div>
            
            {drug.manufacturer && (
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Manufacturer</p>
                <p className="text-sm font-medium text-gray-900">{drug.manufacturer}</p>
              </div>
            )}
            
            {drug.category && (
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Category</p>
                <p className="text-sm font-medium text-gray-900">{drug.category}</p>
              </div>
            )}
            
            {drug.description && (
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Description</p>
                <p className="text-sm text-gray-700 leading-relaxed">{drug.description}</p>
              </div>
            )}
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
}