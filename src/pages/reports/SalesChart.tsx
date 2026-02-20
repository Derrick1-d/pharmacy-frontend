import { useEffect, useState } from 'react';
import { useAppSelector } from '../../app/hooks';
import { FiBarChart2 } from 'react-icons/fi';

interface SalesChartProps {
  timeRange: 'day' | 'month' | 'year';
}

export default function SalesChart({ timeRange }: SalesChartProps) {
  const sales = useAppSelector((state) => state.sales.list);
  const [chartData, setChartData] = useState<{ label: string; value: number }[]>([]);

  useEffect(() => {
    // Process sales data based on time range
    const processedData = processSalesData(sales, timeRange);
    setChartData(processedData);
  }, [sales, timeRange]);

  const processSalesData = (salesList: any[], range: string) => {
    const now = new Date();
    const data: { [key: string]: number } = {};

    salesList.forEach((sale) => {
      const saleDate = new Date(sale.saleDate);
      let key = '';

      if (range === 'day') {
        // Group by hour
        key = `${saleDate.getHours()}:00`;
      } else if (range === 'month') {
        // Group by day
        key = saleDate.getDate().toString();
      } else {
        // Group by month
        key = saleDate.toLocaleDateString('en-US', { month: 'short' });
      }

      data[key] = (data[key] || 0) + Number(sale.totalAmount);
    });

    return Object.entries(data).map(([label, value]) => ({ label, value }));
  };

  const maxValue = Math.max(...chartData.map((d) => d.value), 1);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-4">
      <div className="flex items-center gap-2 mb-4">
        <FiBarChart2 className="text-purple-600 text-xl" />
        <h2 className="text-base font-semibold text-gray-900">
          Sales Trend - {timeRange === 'day' ? 'Today' : timeRange === 'month' ? 'This Month' : 'This Year'}
        </h2>
      </div>

      {chartData.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <p>No sales data available for this period</p>
        </div>
      ) : (
        <div className="flex items-end gap-2 h-64">
          {chartData.map((item, index) => (
            <div key={index} className="flex-1 flex flex-col items-center">
              <div
                className="w-full bg-gradient-to-t from-purple-500 to-purple-400 rounded-t hover:from-purple-600 hover:to-purple-500 transition-colors cursor-pointer relative group"
                style={{ height: `${(item.value / maxValue) * 100}%`, minHeight: '20px' }}
              >
                <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  ${item.value.toFixed(2)}
                </div>
              </div>
              <p className="text-xs text-gray-600 mt-2">{item.label}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}