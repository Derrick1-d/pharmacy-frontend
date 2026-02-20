import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ProtectedRoute from './routes/ProtectedRoute';
import { useAppDispatch } from './app/hooks';
import { setToken } from './features/auth/authSlice';
import { ToastProvider } from './components/common/ToastProvider.tsx';
import AdminLayout from './layouts/AdminLayouts';
import Drugs from './pages/Drugs';
import Inventory from './pages/Inventory';
import Suppliers from './pages/Suppliers';
import Purchases from './pages/Purchases';
import Sales from './pages/Sales';
import Reports from './pages/Reports';
import AlertsWidget from './components/AlertsWidgets';
import SalesHistory from './pages/SalesHistory';
import SalesDetails from './pages/SalesDetails';


function App() {
  const dispatch = useAppDispatch();
  
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      dispatch(setToken(token));
    }
  }, [dispatch]);

  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<Login />} />
          
          {/* Protected Admin Area */}
          <Route
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="drugs" element={<Drugs />} />
            <Route path="inventory" element={<Inventory />} />
            <Route path="suppliers" element={<Suppliers />} />
            <Route path="purchases" element={<Purchases />} />
            <Route path="sales" element={<Sales />} />
            <Route path="/sales-history" element={<SalesHistory/>}/>
            <Route path="reports" element={<Reports />} />
            <Route path="alerts" element={<AlertsWidget />} />
            <Route path="/sales-history/:date" element={<SalesDetails />} />
          </Route>
          
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}

export default App;