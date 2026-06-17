import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DollarSign, Calendar, Clock, Users, TrendingUp, ArrowUpRight } from 'lucide-react';
import { AnimatedSection, AnimatedStagger, FadeInItem } from '../../components/ui/AnimatedSection';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';

interface Stats {
  totalRevenue: number;
  todayBookings: number;
  pendingAppointments: number;
  completedAppointments: number;
  customerCount: number;
}

export function AdminDashboard() {
  const { isAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats>({
    totalRevenue: 0, todayBookings: 0, pendingAppointments: 0, completedAppointments: 0, customerCount: 0,
  });
  const [recentBookings, setRecentBookings] = useState<any[]>([]);

  useEffect(() => {
    if (authLoading) return;
    if (!isAdmin) { navigate('/dashboard'); return; }
    loadData();
  }, [isAdmin, authLoading]);

  async function loadData() {
    const today = new Date().toISOString().split('T')[0];
    const [todayRes, pendingRes, completedRes, customerRes, revenueRes, recentRes] = await Promise.all([
      supabase.from('bookings').select('*', { count: 'exact', head: true }).eq('booking_date', today),
      supabase.from('bookings').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
      supabase.from('bookings').select('*', { count: 'exact', head: true }).eq('status', 'completed'),
      supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'customer'),
      supabase.from('bookings').select('advance_paid').in('status', ['confirmed', 'completed']),
      supabase.from('bookings').select('*, service:services(name)').order('created_at', { ascending: false }).limit(5),
    ]);
    const totalRevenue = (revenueRes.data || []).reduce((sum: number, b: any) => sum + (b.advance_paid || 0), 0);
    setStats({ totalRevenue, todayBookings: todayRes.count || 0, pendingAppointments: pendingRes.count || 0, completedAppointments: completedRes.count || 0, customerCount: customerRes.count || 0 });
    setRecentBookings(recentRes.data || []);
  }

  if (authLoading) return null;
  if (!isAdmin) return null;

  const statCards = [
    { label: 'Total Revenue', value: `₹${stats.totalRevenue.toLocaleString('en-IN')}`, icon: DollarSign, color: 'text-green-600', bg: 'bg-green-50' },
    { label: "Today's Bookings", value: stats.todayBookings, icon: Calendar, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Pending', value: stats.pendingAppointments, icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50' },
    { label: 'Completed', value: stats.completedAppointments, icon: TrendingUp, color: 'text-primary-600', bg: 'bg-primary-50' },
    { label: 'Customers', value: stats.customerCount, icon: Users, color: 'text-primary-600', bg: 'bg-primary-50' },
  ];

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-50 text-yellow-700',
    confirmed: 'bg-green-50 text-green-700',
    completed: 'bg-primary-50 text-primary-600',
    cancelled: 'bg-red-50 text-red-600',
  };

  return (
    <div>
      <AnimatedSection>
        <div className="mb-8">
          <h1 className="font-display text-2xl font-bold">Dashboard</h1>
          <p className="text-primary-500 text-sm mt-1">Overview of your barbershop performance.</p>
        </div>
      </AnimatedSection>

      <AnimatedStagger className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        {statCards.map(s => (
          <FadeInItem key={s.label}>
            <div className="rounded-2xl bg-white border border-primary-100/60 p-5 hover:shadow-md transition-shadow">
              <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center mb-3`}>
                <s.icon className={`w-5 h-5 ${s.color}`} />
              </div>
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-xs text-primary-400 mt-1">{s.label}</p>
            </div>
          </FadeInItem>
        ))}
      </AnimatedStagger>

      <AnimatedSection delay={0.2}>
        <div className="rounded-2xl bg-white border border-primary-100/60">
          <div className="p-5 border-b border-primary-100 flex justify-between items-center">
            <h2 className="font-semibold">Recent Bookings</h2>
            <button onClick={() => navigate('/admin/bookings')} className="text-sm font-medium text-gold-600 hover:text-gold-700 flex items-center gap-1 transition-colors">
              View All <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
          {recentBookings.length === 0 ? (
            <div className="p-10 text-center text-primary-400 text-sm">No bookings yet.</div>
          ) : (
            <div className="divide-y divide-primary-100">
              {recentBookings.map(b => (
                <div key={b.id} className="p-4 flex items-center justify-between hover:bg-primary-50/30 transition-colors">
                  <div>
                    <p className="font-medium text-sm">{b.customer_name}</p>
                    <p className="text-xs text-primary-400 mt-0.5">{b.service?.name} &middot; {b.booking_date} at {b.booking_time}</p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize ${statusColors[b.status] || ''}`}>{b.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </AnimatedSection>
    </div>
  );
}
