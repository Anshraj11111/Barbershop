import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Check, X } from 'lucide-react';
import { AnimatedSection } from '../../components/ui/AnimatedSection';
import { EmptyState } from '../../components/ui/EmptyState';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';

const STATUS_OPTIONS = ['all', 'pending', 'confirmed', 'completed', 'cancelled'];

export function AdminBookings() {
  const { isAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (authLoading) return;
    if (!isAdmin) { navigate('/dashboard'); return; }
    fetchBookings();
  }, [isAdmin, authLoading, statusFilter]);

  async function fetchBookings() {
    let query = supabase.from('bookings').select('*, service:services(name)').order('created_at', { ascending: false });
    if (statusFilter !== 'all') query = query.eq('status', statusFilter);
    const { data } = await query;
    setBookings(data || []);
  }

  async function updateStatus(id: string, status: string) {
    await supabase.from('bookings').update({ status, updated_at: new Date().toISOString() }).eq('id', id);
    fetchBookings();
  }

  const filtered = search
    ? bookings.filter(b => b.customer_name?.toLowerCase().includes(search.toLowerCase()) || b.customer_email?.toLowerCase().includes(search.toLowerCase()))
    : bookings;

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-50 text-yellow-700',
    confirmed: 'bg-green-50 text-green-700',
    completed: 'bg-primary-50 text-primary-600',
    cancelled: 'bg-red-50 text-red-600',
  };

  if (authLoading) return null;
  if (!isAdmin) return null;

  return (
    <div>
      <AnimatedSection>
        <div className="mb-6">
          <h1 className="font-display text-2xl font-bold">Bookings</h1>
          <p className="text-primary-500 text-sm mt-1">View and manage all bookings.</p>
        </div>
      </AnimatedSection>

      <AnimatedSection delay={0.1}>
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-400" />
            <input type="text" placeholder="Search by name or email..." value={search} onChange={e => setSearch(e.target.value)} className="input-field pl-10" />
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {STATUS_OPTIONS.map(s => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium capitalize transition-all ${
                  statusFilter === s ? 'bg-primary-900 text-white' : 'bg-white border border-primary-200 text-primary-500 hover:border-primary-400'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </AnimatedSection>

      {filtered.length === 0 ? (
        <EmptyState icon="calendar" title="No Bookings Found" description="No bookings match your current filters." />
      ) : (
        <div className="space-y-3">
          {filtered.map(b => (
            <AnimatedSection key={b.id}>
              <div className="rounded-2xl bg-white border border-primary-100/60 p-5 hover:shadow-md transition-shadow">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="font-semibold text-sm">{b.customer_name}</h3>
                      <span className={`px-2.5 py-0.5 rounded-lg text-[11px] font-semibold capitalize ${statusColors[b.status] || ''}`}>{b.status}</span>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-primary-400">
                      <span>{b.service?.name}</span>
                      <span>{b.booking_date} at {b.booking_time}</span>
                      <span className="font-medium text-primary-600">₹{b.total_amount}</span>
                    </div>
                    <p className="text-[11px] text-primary-300 mt-1">{b.customer_email} {b.customer_phone && `\u00B7 ${b.customer_phone}`}</p>
                  </div>
                  <div className="flex gap-2">
                    {b.status === 'pending' && (
                      <>
                        <button onClick={() => updateStatus(b.id, 'confirmed')} className="px-3 py-1.5 rounded-lg bg-green-50 text-green-700 text-xs font-medium hover:bg-green-100 transition-colors flex items-center gap-1"><Check className="w-3 h-3" /> Approve</button>
                        <button onClick={() => updateStatus(b.id, 'cancelled')} className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-medium hover:bg-red-100 transition-colors flex items-center gap-1"><X className="w-3 h-3" /> Reject</button>
                      </>
                    )}
                    {b.status === 'confirmed' && (
                      <button onClick={() => updateStatus(b.id, 'completed')} className="px-3 py-1.5 rounded-lg bg-primary-50 text-primary-700 text-xs font-medium hover:bg-primary-100 transition-colors flex items-center gap-1"><Check className="w-3 h-3" /> Complete</button>
                    )}
                  </div>
                </div>
              </div>
            </AnimatedSection>
          ))}
        </div>
      )}
    </div>
  );
}
