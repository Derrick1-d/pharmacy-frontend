import { useRef } from 'react';
import { FiX, FiPrinter, FiDownload } from 'react-icons/fi';

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  sale: {
    id: string;
    items: { drugId: string; quantity: number }[];
    paymentMethod: string;
    totalAmount: number;
    saleDate: string;
  };
  drugs: any[];
}

export default function ReceiptModal({ isOpen, onClose, sale, drugs }: ReceiptModalProps) {
  const receiptRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    // Create a simplified version for download
    const receiptContent = receiptRef.current?.innerHTML || '';
    const blob = new Blob([`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Receipt #${sale.id.slice(0, 8)}</title>
        <style>
          body { font-family: 'Courier New', monospace; max-width: 400px; margin: 20px auto; }
          .receipt { padding: 20px; }
          .header { text-align: center; margin-bottom: 20px; border-bottom: 2px dashed #000; padding-bottom: 10px; }
          .item { display: flex; justify-content: space-between; margin: 5px 0; }
          .total { border-top: 2px solid #000; margin-top: 10px; padding-top: 10px; font-weight: bold; }
        </style>
      </head>
      <body>${receiptContent}</body>
      </html>
    `], { type: 'text/html' });
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `receipt-${sale.id.slice(0, 8)}.html`;
    a.click();
  };

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
          {/* Header - Hidden when printing */}
          <div className="flex items-center justify-between p-4 border-b no-print">
            <h2 className="text-lg font-semibold text-gray-900">Sale Receipt</h2>
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrint}
                className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                title="Print Receipt"
              >
                <FiPrinter className="text-xl" />
              </button>
              <button
                onClick={handleDownload}
                className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                title="Download Receipt"
              >
                <FiDownload className="text-xl" />
              </button>
              <button
                onClick={onClose}
                className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <FiX className="text-xl" />
              </button>
            </div>
          </div>

          {/* Receipt Content */}
          <div ref={receiptRef} className="p-6 font-mono text-sm">
            {/* Pharmacy Header */}
            <div className="text-center mb-6 pb-4 border-b-2 border-dashed border-gray-400">
              <h1 className="text-2xl font-bold text-gray-900 mb-1">GREEN PHARMACY</h1>
              <p className="text-xs text-gray-600">123 Healthcare Street, Medical District</p>
              <p className="text-xs text-gray-600">Tel: (555) 123-4567</p>
              <p className="text-xs text-gray-600">Email: info@greenpharmacy.com</p>
            </div>

            {/* Receipt Info */}
            <div className="mb-4 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-gray-600">Receipt #:</span>
                <span className="font-semibold">#{sale.id.slice(0, 8).toUpperCase()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Date:</span>
                <span>{new Date(sale.saleDate).toLocaleString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Payment:</span>
                <span className="capitalize">{sale.paymentMethod.replace('_', ' ')}</span>
              </div>
            </div>

            {/* Items */}
            <div className="mb-4 border-t-2 border-b-2 border-gray-400 py-3">
              <div className="flex justify-between text-xs font-semibold mb-2 pb-2 border-b border-gray-300">
                <span>ITEM</span>
                <span>QTY</span>
                <span>PRICE</span>
                <span>TOTAL</span>
              </div>
              
              {sale.items.map((item, index) => {
                const drug = drugs.find((d) => d.id === item.drugId);
                if (!drug) return null;
                
                const itemTotal = Number(drug.sellingPrice) * item.quantity;
                
                return (
                  <div key={index} className="mb-3">
                    <div className="flex justify-between items-start text-xs mb-1">
                      <span className="flex-1 font-semibold">{drug.name}</span>
                    </div>
                    <div className="flex justify-between text-xs text-gray-600 pl-2">
                      <span className="flex-1">{drug.strength}</span>
                      <span className="w-12 text-center">{item.quantity}</span>
                      <span className="w-16 text-right">${Number(drug.sellingPrice).toFixed(2)}</span>
                      <span className="w-16 text-right font-semibold">${itemTotal.toFixed(2)}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Totals */}
            <div className="space-y-2 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal:</span>
                <span>${sale.totalAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Tax (0%):</span>
                <span>$0.00</span>
              </div>
              <div className="flex justify-between text-lg font-bold pt-2 border-t-2 border-gray-800">
                <span>TOTAL:</span>
                <span>${sale.totalAmount.toFixed(2)}</span>
              </div>
            </div>

            {/* Footer */}
            <div className="text-center text-xs text-gray-600 border-t-2 border-dashed border-gray-400 pt-4 space-y-1">
              <p className="font-semibold">Thank you for your purchase!</p>
              <p>Please keep this receipt for your records</p>
              <p className="text-xs mt-2">For inquiries: support@greenpharmacy.com</p>
            </div>
          </div>

          {/* Footer Actions - Hidden when printing */}
          <div className="flex gap-3 p-4 border-t no-print">
            <button
              onClick={handlePrint}
              className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <FiPrinter />
              Print Receipt
            </button>
            <button
              onClick={onClose}
              className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 py-2 rounded-lg font-semibold transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      {/* Print Styles */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .no-print {
            display: none !important;
          }
          div[class*="fixed"] > div {
            visibility: visible;
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
        }
      `}</style>
    </>
  );
}