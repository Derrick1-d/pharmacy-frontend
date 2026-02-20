import { useAppSelector } from '../../app/hooks';
import { FiTrendingUp } from 'react-icons/fi';

export default function TopPerformers() {
  const topDrugs = useAppSelector((state) => state.reports?.topDrugs || []);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-4">
      <div className="flex items-center gap-2 mb-4">
        <FiTrendingUp className="text-green-600 text-xl" />
        <h2 className="text-base font-semibold text-gray-900">Top Selling Products</h2>
      </div>

      {topDrugs.length === 0 ? (
        <div className="text-center py-8 text-gray-400">
          <p>No sales data available</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {topDrugs.slice(0, 3).map((drug, index) => (
            <div
              key={drug.id || index} // Fixed: Added key with fallback
              className="border border-gray-200 rounded-lg p-3 hover:border-green-300 hover:shadow-md transition-all"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${
                  index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : 'bg-orange-500'
                }`}>
                  {index + 1}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-sm text-gray-900">{drug.name}</p>
                  <p className="text-xs text-gray-500">{drug.genericName || 'N/A'}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-gray-50 rounded p-2">
                  <p className="text-gray-600">Revenue</p>
                  <p className="font-bold text-green-600">${(drug.revenue || 0).toLocaleString()}</p>
                </div>
                <div className="bg-gray-50 rounded p-2">
                  <p className="text-gray-600">Units Sold</p>
                  <p className="font-bold text-gray-900">{drug.unitsSold || 0}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}