import { Suspense, useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Truck, Users, Settings, Files, LineChart, DollarSign, ShoppingCart,
  Factory, Package, Mail, FileText, Bell, Plus, Menu, X, LogOut, Globe,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../utils/api';
import AdminSearch from '../components/AdminSearch';
import Logo from '../components/Logo';
import DemoBanner from '../components/DemoBanner';
import Loading from '../components/Loading';

const navigation = [
  { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Orders', href: '/admin/orders', icon: ShoppingCart },
  { name: 'Sales', href: '/admin/sales', icon: LineChart },
  { name: 'Production', href: '/admin/production', icon: Factory },
  { name: 'Products', href: '/admin/products', icon: Package },
  { name: 'Transport', href: '/admin/transport', icon: Truck },
  { name: 'Workers', href: '/admin/workers', icon: Users },
  { name: 'Suppliers', href: '/admin/suppliers', icon: Files },
  { name: 'Finance', href: '/admin/finance', icon: DollarSign },
  { name: 'Messages', href: '/admin/messages', icon: Mail },
  { name: 'Reports', href: '/admin/reports', icon: FileText },
  { name: 'Settings', href: '/admin/settings', icon: Settings },
];

const newEntries = [
  { name: 'Sale', path: '/admin/sales' },
  { name: 'Production batch', path: '/admin/production' },
  { name: 'Product', path: '/admin/products' },
  { name: 'Vehicle', path: '/admin/transport' },
  { name: 'Worker', path: '/admin/workers' },
  { name: 'Supplier', path: '/admin/suppliers' },
  { name: 'Transaction', path: '/admin/finance' },
];

export default function AdminLayout() {
  const [isMenuOpen, setIsMenuOpen] = useState(false); // small screens only
  const [isNewEntryOpen, setIsNewEntryOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  useEffect(() => {
    const fetchUnreadCount = async () => {
      try {
        const data = await apiFetch('/orders/unread');
        setUnreadCount(data.count || 0);
      } catch (error) {
        console.error('Failed to fetch unread orders:', error);
      }
    };
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleMarkRead = async () => {
    navigate('/admin/orders');
    if (unreadCount === 0) return;
    try {
      await apiFetch('/orders/mark-read', { method: 'PUT' });
      setUnreadCount(0);
    } catch (error) {
      console.error('Failed to mark orders as read:', error);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const title = navigation.find((n) => location.pathname.startsWith(n.href))?.name || 'Dashboard';

  return (
    <div className="flex flex-col h-dvh bg-gray-50 overflow-hidden text-[13px]">
      <DemoBanner />
      <div className="flex flex-1 min-h-0">

        {isMenuOpen && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setIsMenuOpen(false)} />}

        {/* Sidebar: always visible on large screens, slides in on small ones */}
        <div className={`fixed inset-y-0 left-0 z-40 w-[240px] bg-white border-r border-gray-100 flex flex-col shadow-sm transition-transform duration-300
          lg:static lg:translate-x-0 lg:visible ${isMenuOpen ? 'translate-x-0' : '-translate-x-full invisible'}`}>
          <div className="h-16 flex items-center px-6 border-b border-gray-100 shrink-0 gap-3">
            <Logo className="h-9 w-9" />
            <div className="flex flex-col">
              <span className="font-bold text-base text-brown-900 leading-tight">BRICKS</span>
              <span className="text-[10px] text-terracotta-600 font-medium tracking-wide uppercase">Plant Management</span>
            </div>
            <button type="button" aria-label="Close menu" onClick={() => setIsMenuOpen(false)} className="ml-auto text-gray-400 lg:hidden">
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
            {navigation.map((item) => {
              const isActive = location.pathname.startsWith(item.href);
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group
                    ${isActive
                      ? 'bg-terracotta-600 text-white shadow-sm shadow-terracotta-600/20'
                      : 'text-gray-500 hover:bg-gray-50 hover:text-brown-900'
                    }`}
                >
                  <item.icon className={`w-[18px] h-[18px] shrink-0 ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-terracotta-500'}`} />
                  <span className="font-medium tracking-tight whitespace-nowrap">{item.name}</span>
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-gray-100 space-y-1">
            <p className="px-3 pb-1 font-semibold text-brown-900 truncate">{user?.name || user?.email}</p>
            <Link to="/" className="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-500 hover:bg-gray-50 hover:text-brown-900">
              <Globe className="w-4 h-4" /> View website
            </Link>
            <button type="button" onClick={handleLogout} className="flex items-center w-full gap-3 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 font-semibold">
              <LogOut className="w-4 h-4" /> Log out
            </button>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-[72px] bg-white border-b border-gray-100 flex items-center justify-between gap-3 px-4 md:px-8 shrink-0 relative z-20">
            <div className="flex items-center gap-3">
              <button type="button" aria-label="Open menu" onClick={() => setIsMenuOpen(true)} className="text-brown-900 lg:hidden">
                <Menu className="w-6 h-6" />
              </button>
              <h1 className="text-xl font-bold text-brown-900 hidden sm:block">{title}</h1>
            </div>

            <div className="flex items-center justify-end gap-3 md:gap-5 flex-1 min-w-0">
              <AdminSearch />

              <button
                type="button"
                aria-label={`New orders: ${unreadCount}`}
                onClick={handleMarkRead}
                className="relative p-2 text-gray-400 hover:text-terracotta-600 transition-colors bg-gray-50 rounded-lg hover:bg-terracotta-600/5 shrink-0"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border border-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              <div className="relative shrink-0" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setIsNewEntryOpen(false)}>
                <button
                  type="button"
                  aria-label="New entry"
                  aria-expanded={isNewEntryOpen}
                  onClick={() => setIsNewEntryOpen((open) => !open)}
                  className="inline-flex items-center justify-center gap-2 bg-terracotta-600 hover:bg-terracotta-700 text-white px-3 md:px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span className="hidden md:inline">New Entry</span>
                </button>
                {isNewEntryOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-100 rounded-xl shadow-xl py-2">
                    {newEntries.map(({ name, path }) => (
                      <Link key={name} to={`${path}?new=1`} onClick={() => setIsNewEntryOpen(false)} className="block px-4 py-2 font-medium text-brown-900 hover:bg-gray-50">
                        {name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto bg-gray-50 p-4 md:p-8 relative">
            <Suspense fallback={<Loading />}>
              <Outlet />
            </Suspense>
          </main>
        </div>
      </div>
    </div>
  );
}
