import { NavLink } from 'react-router-dom';
import {
  FiHome,
  FiPackage,
  FiBox,
  FiTruck,
  FiShoppingCart,
  FiDollarSign,
  FiBarChart2,
  FiBell,
} from 'react-icons/fi';

const links = [
  { name: 'Dashboard', path: '/', icon: FiHome },
  { name: 'Drugs', path: '/drugs', icon: FiPackage },
  { name: 'Inventory', path: '/inventory', icon: FiBox },
  { name: 'Suppliers', path: '/suppliers', icon: FiTruck },
  { name: 'Purchases', path: '/purchases', icon: FiShoppingCart },
  { name: 'Sales', path: '/sales', icon: FiDollarSign },
    { name: 'Sales History', path: '/sales-history', icon: FiDollarSign },

  { name: 'Reports', path: '/reports', icon: FiBarChart2 },
  { name: 'Alerts', path: '/alerts', icon: FiBell },
];

export default function Sidebar({ isOpen, onClose, isCollapsed }) {
  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <aside 
        className={`
  fixed lg:sticky top-0 left-0 z-50
  bg-gradient-to-b from-gray-900 to-black text-white h-screen 
  transform transition-all duration-300 ease-in-out
  ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
  ${isCollapsed ? 'lg:w-20' : 'lg:w-72'}
  w-72
`}
      >
        {/* Close button for mobile */}
        <button
          onClick={onClose}
          className="lg:hidden absolute top-6 right-6 text-white hover:text-green-200 transition-colors"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Header */}
        <div className={`px-6 py-8 border-b border-green-500/30 ${isCollapsed ? 'lg:text-center lg:px-3' : ''}`}>
          {isCollapsed ? (
            <div className="hidden lg:block">
              <FiPackage className="text-4xl mx-auto" />
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="bg-white/10 p-3 rounded-xl">
                <FiPackage className="text-3xl" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Pharmacy</h2>
                <p className="text-green-200 text-sm">Management System</p>
              </div>
            </div>
          )}
          <div className="lg:hidden flex items-center gap-3">
            <div className="bg-white/10 p-3 rounded-xl">
              <FiPackage className="text-3xl" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Pharmacy</h2>
              <p className="text-green-200 text-sm">Management System</p>
            </div>
          </div>
        </div>
        
        {/* Navigation */}
        <nav className="flex flex-col gap-1 p-4">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.path}
                to={link.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-4 no-underline py-3.5 px-4 rounded-xl transition-all duration-200 group ${
                    isActive 
                      ? 'bg-white text-green-600 font-semibold shadow-lg transform scale-105' 
                      : 'text-green-50 hover:bg-white/10 hover:text-white'
                  } ${isCollapsed ? 'lg:justify-center lg:px-3' : ''}`
                }
                title={isCollapsed ? link.name : ''}
              >
                <Icon className={`${isCollapsed ? 'text-2xl' : 'text-xl'} flex-shrink-0`} />
                <span className={`${isCollapsed ? 'lg:hidden' : ''} font-medium`}>
                  {link.name}
                </span>
              </NavLink>
            );
          })}
        </nav>

        {/* Footer */}
        {!isCollapsed && (
          <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-green-500/30 lg:block hidden">
            <div className="bg-white/10 rounded-xl p-4">
              <p className="text-sm text-green-100 mb-1">Need Help?</p>
              <button className="text-sm font-semibold text-white hover:text-green-200 transition-colors">
                Contact Support →
              </button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}