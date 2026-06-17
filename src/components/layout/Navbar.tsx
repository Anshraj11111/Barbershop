import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Scissors, Bell, CheckCircle, Clock, XCircle, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';

interface Notif {
  id: string;
  type: 'confirmed' | 'cancelled' | 'pending' | 'completed';
  message: string;
  service: string;
  date: string;
  time: string;
  read: boolean;
  created_at: string;
}

const typeConfig = {
  confirmed: { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50', label: 'Booking Confirmed' },
  pending:   { icon: Clock,        color: 'text-yellow-600', bg: 'bg-yellow-50', label: 'Booking Received' },
  cancelled: { icon: XCircle,      color: 'text-red-500',    bg: 'bg-red-50',    label: 'Booking Cancelled' },
  completed: { icon: CheckCircle,  color: 'text-primary-600', bg: 'bg-primary-50', label: 'Service Completed' },
};

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notif[]>([]);
  const notifRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const isAuthPage = location.pathname === '/auth';

  // Scroll handler
  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    setScrolled(window.scrollY > 20);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => { setMobileOpen(false); setNotifOpen(false); }, [location]);

  // Close notif dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Fetch bookings as notifications + realtime subscription
  useEffect(() => {
    if (!user) { setNotifications([]); return; }
    fetchNotifications();

    // Realtime: listen for booking status changes
    const channel = supabase
      .channel('booking-notifications')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'bookings',
        filter: `customer_id=eq.${user.id}`,
      }, () => {
        fetchNotifications();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user]);

  async function fetchNotifications() {
    if (!user) return;
    const { data } = await supabase
      .from('bookings')
      .select('id, status, booking_date, booking_time, created_at, service:services(name)')
      .eq('customer_id', user.id)
      .order('created_at', { ascending: false })
      .limit(20);

    if (!data) return;

    const readIds: string[] = JSON.parse(localStorage.getItem(`notif_read_${user.id}`) || '[]');

    const notifs: Notif[] = data.map((b: any) => ({
      id: b.id,
      type: b.status as Notif['type'],
      message: getNotifMessage(b.status, b.service?.name),
      service: b.service?.name || 'Service',
      date: b.booking_date,
      time: b.booking_time,
      read: readIds.includes(b.id),
      created_at: b.created_at,
    }));

    setNotifications(notifs);
  }

  function getNotifMessage(status: string, service: string) {
    switch (status) {
      case 'confirmed': return `Your ${service} booking is confirmed! Pay advance to lock your slot.`;
      case 'pending':   return `Your ${service} booking is received and awaiting approval.`;
      case 'cancelled': return `Your ${service} booking has been cancelled.`;
      case 'completed': return `Your ${service} appointment is completed. Thanks for visiting!`;
      default:          return `Booking update: ${status}`;
    }
  }

  function markAllRead() {
    if (!user) return;
    const ids = notifications.map(n => n.id);
    localStorage.setItem(`notif_read_${user.id}`, JSON.stringify(ids));
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }

  function markRead(id: string) {
    if (!user) return;
    const readIds: string[] = JSON.parse(localStorage.getItem(`notif_read_${user.id}`) || '[]');
    if (!readIds.includes(id)) {
      readIds.push(id);
      localStorage.setItem(`notif_read_${user.id}`, JSON.stringify(readIds));
    }
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }

  const unreadCount = notifications.filter(n => !n.read).length;

  if (isAdminRoute) return null;

  const isHeroPage = location.pathname === '/' && !scrolled;
  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/services', label: 'Services' },
    { to: '/face-shape', label: 'Style Guide' },
    { to: '/location', label: 'Location' },
  ];

  const textColor = isHeroPage ? 'text-white/70 hover:text-white' : 'text-primary-500 hover:text-primary-900';
  const activeColor = isHeroPage ? 'text-white bg-white/10' : 'text-primary-900 bg-primary-50';
  const logoColor = isHeroPage ? 'text-white' : 'text-primary-900';
  const navBg = scrolled || isAuthPage
    ? 'bg-white/90 backdrop-blur-2xl shadow-sm border-b border-primary-100/30'
    : 'bg-transparent';

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${navBg}`}>
      <div className="container-app">
        <div className="flex items-center justify-between h-16 md:h-[72px]">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 bg-gold-400 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform">
              <Scissors className="w-4 h-4 text-primary-900" />
            </div>
            <span className={`font-display text-xl font-bold tracking-tight transition-colors duration-300 ${logoColor}`}>
              Elite <span className="text-gold-400">Barber</span>
            </span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(link => (
              <Link key={link.to} to={link.to}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname === link.to ? activeColor : textColor
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Desktop right */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                {/* Notification Bell */}
                <div className="relative" ref={notifRef}>
                  <button
                    onClick={() => { setNotifOpen(!notifOpen); if (!notifOpen) markAllRead(); }}
                    className={`relative p-2 rounded-lg transition-colors ${
                      isHeroPage ? 'hover:bg-white/10 text-white/70 hover:text-white' : 'hover:bg-primary-50 text-primary-500 hover:text-primary-900'
                    }`}
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>

                  {/* Dropdown */}
                  <AnimatePresence>
                    {notifOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-xl border border-primary-100 overflow-hidden z-50"
                      >
                        {/* Header */}
                        <div className="flex items-center justify-between px-4 py-3 border-b border-primary-100">
                          <h3 className="font-semibold text-sm text-primary-900">Notifications</h3>
                          {notifications.length > 0 && (
                            <button onClick={markAllRead} className="text-xs text-gold-600 hover:text-gold-700 font-medium">
                              Mark all read
                            </button>
                          )}
                        </div>

                        {/* List */}
                        <div className="max-h-80 overflow-y-auto">
                          {notifications.length === 0 ? (
                            <div className="py-10 text-center">
                              <Bell className="w-8 h-8 text-primary-200 mx-auto mb-2" />
                              <p className="text-sm text-primary-400">No notifications yet</p>
                            </div>
                          ) : (
                            notifications.map(n => {
                              const cfg = typeConfig[n.type] || typeConfig.pending;
                              const Icon = cfg.icon;
                              return (
                                <button
                                  key={n.id}
                                  onClick={() => { markRead(n.id); navigate('/dashboard'); setNotifOpen(false); }}
                                  className={`w-full text-left px-4 py-3 hover:bg-primary-50/60 transition-colors border-b border-primary-50 last:border-0 ${
                                    !n.read ? 'bg-blue-50/30' : ''
                                  }`}
                                >
                                  <div className="flex items-start gap-3">
                                    <div className={`w-8 h-8 rounded-lg ${cfg.bg} flex items-center justify-center shrink-0 mt-0.5`}>
                                      <Icon className={`w-4 h-4 ${cfg.color}`} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <p className={`text-xs font-semibold ${cfg.color} mb-0.5`}>{cfg.label}</p>
                                      <p className="text-xs text-primary-700 leading-relaxed">{n.message}</p>
                                      <div className="flex items-center gap-2 mt-1 text-[10px] text-primary-400">
                                        <Calendar className="w-3 h-3" />
                                        <span>{n.date} · {n.time}</span>
                                      </div>
                                    </div>
                                    {!n.read && (
                                      <div className="w-2 h-2 bg-blue-500 rounded-full shrink-0 mt-1.5" />
                                    )}
                                  </div>
                                </button>
                              );
                            })
                          )}
                        </div>

                        {/* Footer */}
                        {notifications.length > 0 && (
                          <div className="px-4 py-2.5 border-t border-primary-100">
                            <Link to="/dashboard" onClick={() => setNotifOpen(false)}
                              className="text-xs text-gold-600 hover:text-gold-700 font-medium"
                            >
                              View all bookings →
                            </Link>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <Link to="/dashboard" className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${textColor}`}>
                  Dashboard
                </Link>
                <button onClick={signOut} className={`text-sm font-medium transition-colors ${textColor}`}>
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/auth" className={`text-sm font-medium transition-colors ${textColor}`}>Sign In</Link>
                <Link to="/booking" className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-gold-400 text-primary-900 rounded-lg font-semibold text-sm transition-all duration-200 hover:bg-gold-300 active:scale-[0.97]">
                  Book Now
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center gap-2">
            {/* Bell on mobile too */}
            {user && (
              <button
                onClick={() => { setNotifOpen(!notifOpen); if (!notifOpen) markAllRead(); }}
                className="relative p-2 rounded-lg"
              >
                <Bell className={`w-5 h-5 ${isHeroPage ? 'text-white' : 'text-primary-900'}`} />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
            )}
            <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2 rounded-lg hover:bg-primary-50/20 transition-colors">
              {mobileOpen ? (
                <X className="w-5 h-5 text-primary-900" />
              ) : (
                <Menu className={`w-5 h-5 ${isHeroPage ? 'text-white' : 'text-primary-900'}`} />
              )}
            </button>
          </div>
        </div>

        {/* Mobile notification dropdown */}
        {user && notifOpen && (
          <div ref={notifRef} className="md:hidden bg-white rounded-2xl shadow-xl border border-primary-100 mb-2 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-primary-100">
              <h3 className="font-semibold text-sm">Notifications</h3>
              <button onClick={markAllRead} className="text-xs text-gold-600 font-medium">Mark all read</button>
            </div>
            <div className="max-h-64 overflow-y-auto">
              {notifications.length === 0 ? (
                <p className="text-sm text-primary-400 text-center py-6">No notifications</p>
              ) : notifications.map(n => {
                const cfg = typeConfig[n.type] || typeConfig.pending;
                const Icon = cfg.icon;
                return (
                  <button key={n.id} onClick={() => { markRead(n.id); navigate('/dashboard'); setNotifOpen(false); }}
                    className="w-full text-left px-4 py-3 hover:bg-primary-50 border-b border-primary-50 last:border-0 flex items-start gap-3"
                  >
                    <div className={`w-7 h-7 rounded-lg ${cfg.bg} flex items-center justify-center shrink-0`}>
                      <Icon className={`w-3.5 h-3.5 ${cfg.color}`} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-primary-900">{cfg.label}</p>
                      <p className="text-xs text-primary-500 mt-0.5">{n.service} · {n.date}</p>
                    </div>
                    {!n.read && <div className="w-2 h-2 bg-blue-500 rounded-full shrink-0 mt-1.5 ml-auto" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden bg-white border-b border-primary-100 overflow-hidden"
          >
            <div className="container-app py-4 space-y-1">
              {navLinks.map(link => (
                <Link key={link.to} to={link.to}
                  className={`block px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    location.pathname === link.to ? 'bg-primary-50 text-primary-900' : 'text-primary-500 hover:bg-primary-50'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <div className="pt-3 border-t border-primary-100 space-y-2">
                {user ? (
                  <>
                    <Link to="/dashboard" className="block px-4 py-2.5 rounded-lg text-sm font-medium text-primary-500 hover:bg-primary-50">Dashboard</Link>
                    <button onClick={() => { signOut(); navigate('/'); }} className="block w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium text-primary-500 hover:bg-primary-50">Sign Out</button>
                  </>
                ) : (
                  <>
                    <Link to="/auth" className="block px-4 py-2.5 rounded-lg text-sm font-medium text-primary-500 hover:bg-primary-50">Sign In</Link>
                    <Link to="/booking" className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-gold-400 text-primary-900 rounded-lg font-semibold text-sm w-full">Book Now</Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
