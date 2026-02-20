import { useAppDispatch } from '../app/hooks';
import { clearState } from '../app/localStorage';
import { useToast } from '../components/common/ToastProvider';
import { FiTrash2, FiDatabase } from 'react-icons/fi';

export default function Settings() {
  const dispatch = useAppDispatch();
  const { showToast } = useToast();

  const handleClearCache = () => {
    if (window.confirm('Are you sure you want to clear all cached data? This will refresh all data from the server.')) {
      clearState();
      showToast('success', 'Cache cleared successfully');
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    }
  };

  const getStorageSize = () => {
    const state = localStorage.getItem('pharmacyReduxState');
    if (!state) return '0 KB';
    const bytes = new Blob([state]).size;
    return `${(bytes / 1024).toFixed(2)} KB`;
  };

  return (
    <div>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-4">
        <h1 className="text-lg font-semibold text-gray-900">Settings</h1>
        <p className="text-xs text-gray-500">Manage your application settings</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <FiDatabase className="text-green-600" />
          Data Management
        </h2>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <p className="text-sm font-medium text-gray-900">Cached Data Size</p>
              <p className="text-xs text-gray-500 mt-1">
                Current storage usage: <strong>{getStorageSize()}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg border border-red-200">
            <div>
              <p className="text-sm font-medium text-gray-900">Clear Cached Data</p>
              <p className="text-xs text-gray-500 mt-1">
                Remove all locally stored data and fetch fresh data from server
              </p>
            </div>
            <button
              onClick={handleClearCache}
              className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors text-sm"
            >
              <FiTrash2 />
              Clear Cache
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}