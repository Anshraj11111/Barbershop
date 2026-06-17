import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DollarSign, TrendingUp } from 'lucide-react';
import { AnimatedSection } from '../../components/ui/AnimatedSection';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';

export function AdminAnalytics() {
  const { isAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [revenueByMonth, setRevenueByMonth] = useState<{ month: string; revenue: number }[]>([]);
  const [popularServices, setPopularServices] = useState<{ name: string; count: number }[]>([]);

  useEffect(() => {
    if (authLoading) return;
    if (!isAdmin) { navigate('/dashboard'); return; }
    loadAnalytics();
  }, [isAdmin, authLoading]);

  async function loadAnalytics() {
    const { data: bookings } = await supabase.from('bookings').select('advance_paid, total_amount, booking_date, service:services(name)').neq('status', 'cancelled');
    if (bookings && bookings.length > 0) {
      const monthMap: Record<string, number> = {};
      const serviceMap: Record<string, number> = {};
      bookings.forEach((b: any) => {
        const d = new Date(b.booking_date);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        monthMap[key] = (monthMap[key] || 0) + (b.total_amount || 0);
        const sName = b.service?.name || 'Unknown';
        serviceMap[sName] = (serviceMap[sName] || 0) + 1;
      });
      setRevenueByMonth(Object.entries(monthMap).map(([month, revenue]) => ({ month, revenue })).sort((a, b) => a.month.localeCompare(b.month)));
      setPopularServices(Object.entries(serviceMap).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count));
    }
  }

  if (authLoading) return null;
  if (!isAdmin) return null;
  const maxRevenue = Math.max(...revenueByMonth.map(r => r.revenue), 1);
  const maxCount = Math.max(...popularServices.map(s => s.count), 1);

  return (
    <div>
      <AnimatedSection>
        <div className="mb-6">
          <h1 className="font-display text-2xl font-bold">Analytics</h1>
          <p className="text-primary-500 text-sm mt-1">Insights into your business performance.</p>
        </div>
      </AnimatedSection>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AnimatedSection delay={0.1}>
          <div className="rounded-2xl bg-white border border-primary-100/60 p-6">
            <h2 className="font-semibold mb-6 flex items-center gap-2"><DollarSign className="w-5 h-5 text-gold-400" /> Revenue by Month</h2>
            {revenueByMonth.length === 0 ? (
              <p className="text-sm text-primary-400 text-center py-10">No revenue data yet.</p>
            ) : (
              <div className="space-y-3">
                {revenueByMonth.map(r => (
                  <div key={r.month} className="flex items-center gap-3">
                    <span className="text-xs text-primary-400 w-16 shrink-0 font-mono">{r.month}</span>
                    <div className="flex-1 h-9 bg-primary-50 rounded-xl overflow-hidden">
                      <div className="h-full bg-gold-400/80 rounded-xl transition-all duration-700 flex items-center pl-3" style={{ width: `${(r.revenue / maxRevenue) * 100}%` }}>
                        <span className="text-xs font-bold text-primary-900">₹{r.revenue}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </AnimatedSection>

        <AnimatedSection delay={0.2}>
          <div className="rounded-2xl bg-white border border-primary-100/60 p-6">
            <h2 className="font-semibold mb-6 flex items-center gap-2"><TrendingUp className="w-5 h-5 text-gold-400" /> Popular Services</h2>
            {popularServices.length === 0 ? (
              <p className="text-sm text-primary-400 text-center py-10">No booking data yet.</p>
            ) : (
              <div className="space-y-3">
                {popularServices.map(s => (
                  <div key={s.name} className="flex items-center gap-3">
                    <span className="text-xs text-primary-600 w-36 shrink-0 truncate font-medium">{s.name}</span>
                    <div className="flex-1 h-9 bg-primary-50 rounded-xl overflow-hidden">
                      <div className="h-full bg-primary-900/60 rounded-xl transition-all duration-700 flex items-center pl-3" style={{ width: `${(s.count / maxCount) * 100}%` }}>
                        <span className="text-xs font-bold text-white">{s.count}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </AnimatedSection>
      </div>
    </div>
  );
}
