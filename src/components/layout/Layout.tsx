import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Calendar, Clock, Scissors, Users, BarChart3, CreditCard, Bell, LogOut, Menu, X, UserCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useState } from 'react';

export function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { signOut } = useAuth();

  const links = [
    { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/admin/bookings', icon: Calendar, label: 'Bookings' },
    { to: '/admin/schedule', icon: Clock, label: 'Schedule' },
    { to: '/admin/services', icon: Scissors, label: 'Services' },
    { to: '/admin/barbers', icon: UserCheck, label: 'Barbers' },
    { to: '/admin/customers', icon: Users, label: 'Customers' },
    { to: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
    { to: '/admin/payments', icon: CreditCard, label: 'Payments' },
    { to: '/admin/notifications', icon: Bell, label: 'Notifications' },
  ];

  return (
    <div className="min-h-screen flex bg-surface-50">
      {/* Desktop sidebar */}
      <aside className="w-64 bg-primary-900 text-white flex-col shrink-0 hidden md:flex min-h-screen">
        <div className="p-5 border-b border-primary-800">
          <Link to="/admin" className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gold-400 rounded-lg flex items-center justify-center">
              <Scissors className="w-4 h-4 text-primary-900" />
            </div>
            <div>
              <span className="font-display text-lg font-bold">Elite Barber</span>
              <p className="text-[10px] text-white/30 uppercase tracking-widest">Admin Panel</p>
            </div>
          </Link>
        </div>

        <nav className="flex-1 p-3 space-y-0.5">
          {links.map(link => (
            <Link
              key={link.to}
              to={link.to}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                location.pathname === link.to
                  ? 'bg-white/10 text-white'
                  : 'text-white/30 hover:text-white/70 hover:bg-white/5'
              }`}
            >
          <link.icon className="w-4 h-4" />
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="p-3 border-t border-primary-800">
          <button onClick={signOut} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/30 hover:text-white/70 hover:bg-white/5 transition-colors w-full">
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-64 bg-primary-900 text-white h-full p-5">
            <button onClick={() => setSidebarOpen(false)} className="absolute top-5 right-5"><X className="w-5 h-5 text-white/50" /></button>
            <div className="mb-6">
              <span className="font-display text-lg font-bold">Elite <span className="text-gold-400">Barber</span></span>
              <p className="text-[10px] text-white/30 uppercase tracking-widest">Admin Panel</p>
            </div>
            <nav className="space-y-0.5">
              {links.map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    location.pathname === link.to ? 'bg-white/10 text-white' : 'text-white/30 hover:text-white/70'
                  }`}
                >
                  <link.icon className="w-4 h-4" /> {link.label}
                </Link>
              ))}
            </nav>
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 min-h-screen">
        <div className="md:hidden flex items-center gap-3 p-4 border-b border-primary-100 bg-white">
          <button onClick={() => setSidebarOpen(true)}><Menu className="w-5 h-5 text-primary-600" /></button>
          <span className="font-display font-bold">Elite Barber Admin</span>
        </div>
        <div className="p-5 md:p-8 max-w-6xl">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
