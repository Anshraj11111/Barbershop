import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Save, QrCode, CheckCircle } from 'lucide-react';
import { AnimatedSection } from '../../components/ui/AnimatedSection';
import { EmptyState } from '../../components/ui/EmptyState';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';

export function AdminPayments() {
  const { isAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [payments, setPayments] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [upiId, setUpiId] = useState('');
  const [upiSaved, setUpiSaved] = useState(false);
  const [upiLoading, setUpiLoading] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!isAdmin) { navigate('/dashboard'); return; }
    fetchPayments();
    loadUpiId();
  }, [isAdmin, authLoading]);

  async function loadUpiId() {
    const { data } = await supabase
      .from('settings')
      .select('value')
      .eq('key', 'upi_id')
      .single();
    if (data) setUpiId(data.value || '');
  }

  async function saveUpiId() {
    if (!upiId.trim()) return;
    setUpiLoading(true);
    await supabase.from('settings').upsert({ key: 'upi_id', value: upiId.trim() }, { onConflict: 'key' });
    setUpiLoading(false);
    setUpiSaved(true);
    setTimeout(() => setUpiSaved(false), 2500);
  }

  async function fetchPayments() {
    const { data } = await supabase.from('payments').select('*').order('created_at', { ascending: false });
    setPayments(data || []);
  }

  const filtered = search
    ? payments.filter(p =>
        p.transaction_id?.toLowerCase().includes(search.toLowerCase()) ||
        p.payment_method?.toLowerCase().includes(search.toLowerCase())
      )
    : payments;

  const statusColors: Record<string, string> = {
    completed: 'bg-green-50 text-green-700',
    pending: 'bg-yellow-50 text-yellow-700',
    failed: 'bg-red-50 text-red-600',
    refunded: 'bg-blue-50 text-blue-700',
  };

  if (authLoading) return null;
  if (!isAdmin) return null;

  return (
    <div>
      <AnimatedSection>
        <div className="mb-6">
          <h1 className="font-display text-2xl font-bold">Payments</h1>
          <p className="text-primary-500 text-sm mt-1">Track transactions and configure UPI payment.</p>
        </div>
      </AnimatedSection>

      {/* UPI Settings */}
      <AnimatedSection delay={0.05}>
        <div className="rounded-2xl bg-white border border-primary-100/60 p-6 mb-6">
          <h2 className="font-semibold text-lg mb-1 flex items-center gap-2">
            <QrCode className="w-5 h-5 text-gold-400" /> UPI Payment Setup
          </h2>
          <p className="text-sm text-primary-400 mb-5">
            Enter your UPI ID — customers will see a QR code at booking payment step.
          </p>
          <div className="flex gap-3 max-w-lg">
            <input
              type="text"
              value={upiId}
              onChange={e => setUpiId(e.target.value)}
              className="input-field flex-1"
              placeholder="yourname@upi  (e.g. shop@okaxis)"
            />
            <button
              onClick={saveUpiId}
              disabled={upiLoading || !upiId.trim()}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gold-400 text-primary-900 rounded-xl font-semibold text-sm hover:bg-gold-300 transition-all disabled:opacity-50 shrink-0"
            >
              {upiSaved ? (
                <><CheckCircle className="w-4 h-4" /> Saved!</>
              ) : (
                <><Save className="w-4 h-4" /> Save</>
              )}
            </button>
          </div>

          {/* Live QR preview */}
          {upiId && (
            <div className="mt-5 flex items-start gap-5 p-4 bg-primary-50/60 rounded-xl border border-primary-100">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(`upi://pay?pa=${upiId}&pn=EliteBarber`)}`}
                alt="UPI QR"
                className="w-28 h-28 rounded-lg border border-primary-200 bg-white"
              />
              <div>
                <p className="text-sm font-semibold text-primary-900 mb-1">QR Preview</p>
                <p className="text-xs text-primary-500 mb-2">This QR will be shown to customers during booking.</p>
                <p className="text-sm font-mono text-primary-700 bg-white px-3 py-1.5 rounded-lg border border-primary-200 inline-block">{upiId}</p>
              </div>
            </div>
          )}
        </div>
      </AnimatedSection>

      {/* Payments Table */}
      <AnimatedSection delay={0.1}>
        <div className="relative mb-6 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-400" />
          <input
            type="text"
            placeholder="Search payments..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-field pl-10"
          />
        </div>
      </AnimatedSection>

      {filtered.length === 0 ? (
        <EmptyState icon="scissors" title="No Payments" description="Payment transactions will appear here once bookings are confirmed." />
      ) : (
        <div className="rounded-2xl bg-white border border-primary-100/60 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-primary-100">
                  <th className="text-left px-5 py-3 text-[11px] font-semibold text-primary-400 uppercase tracking-wider">ID</th>
                  <th className="text-left px-5 py-3 text-[11px] font-semibold text-primary-400 uppercase tracking-wider">Amount</th>
                  <th className="text-left px-5 py-3 text-[11px] font-semibold text-primary-400 uppercase tracking-wider">Type</th>
                  <th className="text-left px-5 py-3 text-[11px] font-semibold text-primary-400 uppercase tracking-wider">Status</th>
                  <th className="text-left px-5 py-3 text-[11px] font-semibold text-primary-400 uppercase tracking-wider">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-primary-100">
                {filtered.map(p => (
                  <tr key={p.id} className="hover:bg-primary-50/30 transition-colors">
                    <td className="px-5 py-3 text-sm font-mono text-primary-500">{p.id.slice(0, 8)}</td>
                    <td className="px-5 py-3 text-sm font-semibold">₹{p.amount}</td>
                    <td className="px-5 py-3 text-sm capitalize text-primary-500">{p.payment_type}</td>
                    <td className="px-5 py-3">
                      <span className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize ${statusColors[p.status] || ''}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-sm text-primary-400">{new Date(p.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
