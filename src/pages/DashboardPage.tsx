import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, Clock, Scissors, Plus, User, LogOut, QrCode, Copy, Check, CheckCircle, AlertCircle } from 'lucide-react';
import { AnimatedSection } from '../components/ui/AnimatedSection';
import { EmptyState } from '../components/ui/EmptyState';
import { Skeleton } from '../components/ui/Skeleton';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import type { Booking } from '../types';
import { format } from 'date-fns';

type Tab = 'upcoming' | 'payment' | 'history' | 'profile';

export function DashboardPage() {
  const { user, profile, loading: authLoading, signOut } = useAuth();
  const [tab, setTab] = useState<Tab>('upcoming');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [upiId, setUpiId] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [paymentDoneId, setPaymentDoneId] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (authLoading) return;
    if (!user) { navigate('/auth'); return; }
    fetchBookings();
    loadUpiId();
  }, [user, authLoading, navigate]);

  async function loadUpiId() {
    const { data } = await supabase.from('settings').select('value').eq('key', 'upi_id').single();
    if (data) setUpiId(data.value || '');
  }

  async function fetchBookings() {
    if (!user) return;
    setLoading(true);
    const { data } = await supabase
      .from('bookings')
      .select('*, service:services(*)')
      .eq('customer_id', user.id)
      .order('booking_date', { ascending: true });
    if (data) setBookings(data as unknown as Booking[]);
    setLoading(false);
  }

  async function cancelBooking(id: string) {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    await supabase.from('bookings').update({ status: 'cancelled' }).eq('id', id);
    fetchBookings();
  }

  async function markPaymentDone(booking: Booking) {
    setPaymentDoneId(booking.id);
    // Insert payment record
    await supabase.from('payments').insert({
      booking_id: booking.id,
      amount: booking.advance_paid,
      payment_type: 'advance',
      status: 'completed',
      payment_method: 'upi',
    });
    fetchBookings();
    setTimeout(() => setPaymentDoneId(null), 3000);
  }

  function copyUpi(bookingId: string) {
    navigator.clipboard.writeText(upiId);
    setCopiedId(bookingId);
    setTimeout(() => setCopiedId(null), 2000);
  }

  // Buckets
  const pending = bookings.filter(b => b.status === 'pending');
  const confirmed = bookings.filter(b => b.status === 'confirmed');
  const upcoming = bookings.filter(b => b.status === 'pending' || b.status === 'confirmed');
  const history = bookings.filter(b => b.status === 'completed' || b.status === 'cancelled');

  // Payment tab = confirmed bookings that need advance payment
  const needsPayment = confirmed;

  const statusConfig: Record<string, { bg: string; text: string; label: string }> = {
    pending:   { bg: 'bg-yellow-50',  text: 'text-yellow-700', label: 'Awaiting Approval' },
    confirmed: { bg: 'bg-green-50',   text: 'text-green-700',  label: 'Confirmed — Pay Now' },
    completed: { bg: 'bg-primary-50', text: 'text-primary-600', label: 'Completed' },
    cancelled: { bg: 'bg-red-50',     text: 'text-red-600',    label: 'Cancelled' },
  };

  if (authLoading) return (
    <div className="pt-28 container-app">
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    </div>
  );
  if (!user) return null;

  return (
    <div className="pt-28 pb-24">
      <div className="container-app">
        <AnimatedSection>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <div>
              <h1 className="font-display text-2xl md:text-3xl font-bold">
                Welcome, {profile?.full_name || 'there'}
              </h1>
              <p className="text-primary-500 text-sm mt-1">Manage your appointments and profile.</p>
            </div>
            <Link to="/booking" className="group inline-flex items-center justify-center gap-2 px-6 py-3 bg-gold-400 text-primary-900 rounded-xl font-semibold text-sm transition-all hover:bg-gold-300">
              <Plus className="w-4 h-4" /> New Booking
            </Link>
          </div>
        </AnimatedSection>

        {/* Confirmed booking alert banner */}
        {needsPayment.length > 0 && tab !== 'payment' && (
          <AnimatedSection>
            <button
              onClick={() => setTab('payment')}
              className="w-full mb-6 p-4 rounded-2xl bg-green-50 border border-green-200 flex items-center gap-3 text-left hover:bg-green-100 transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center shrink-0">
                <QrCode className="w-5 h-5 text-green-600" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-green-800 text-sm">
                  {needsPayment.length} booking{needsPayment.length > 1 ? 's' : ''} confirmed — Pay advance now
                </p>
                <p className="text-xs text-green-600 mt-0.5">
                  Click here to pay via UPI and confirm your slot
                </p>
              </div>
              <span className="text-green-600 text-sm font-semibold">Pay Now →</span>
            </button>
          </AnimatedSection>
        )}

        {/* Tabs */}
        <div className="flex gap-1 bg-white border border-primary-100/60 rounded-xl p-1 mb-8 w-full max-w-xl">
          {([
            { key: 'upcoming', label: 'Upcoming', count: upcoming.length },
            { key: 'payment', label: 'Payment', count: needsPayment.length },
            { key: 'history', label: 'History', count: 0 },
            { key: 'profile', label: 'Profile', count: 0 },
          ] as { key: Tab; label: string; count: number }[]).map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all relative ${
                tab === t.key ? 'bg-primary-900 text-white shadow-sm' : 'text-primary-500 hover:text-primary-700'
              }`}
            >
              {t.label}
              {t.count > 0 && (
                <span className={`absolute -top-1 -right-1 w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center ${
                  tab === t.key ? 'bg-gold-400 text-primary-900' : 'bg-red-500 text-white'
                }`}>
                  {t.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ── UPCOMING ── */}
        {tab === 'upcoming' && (
          <div>
            {loading ? (
              <div className="space-y-4">{[1, 2].map(i => <BookingSkeleton key={i} />)}</div>
            ) : upcoming.length === 0 ? (
              <EmptyState
                icon="calendar"
                title="No Upcoming Appointments"
                description="You don't have any upcoming appointments. Book one now!"
                action={
                  <Link to="/booking" className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gold-400 text-primary-900 rounded-xl font-semibold text-sm transition-all hover:bg-gold-300">
                    <Plus className="w-4 h-4" /> Book Appointment
                  </Link>
                }
              />
            ) : (
              <div className="space-y-4">
                {upcoming.map(booking => {
                  const sc = statusConfig[booking.status] || statusConfig.pending;
                  return (
                    <AnimatedSection key={booking.id}>
                      <div className="rounded-2xl bg-white border border-primary-100/60 p-5 hover:shadow-md transition-shadow">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex items-start gap-4">
                            <div className="w-12 h-12 rounded-xl bg-gold-400/10 flex items-center justify-center shrink-0">
                              <Scissors className="w-6 h-6 text-gold-400" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-lg">{booking.service?.name || 'Service'}</h3>
                              <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-primary-500">
                                <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{booking.booking_date}</span>
                                <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{booking.booking_time}</span>
                              </div>
                              <div className="flex items-center gap-3 mt-2 text-xs text-primary-400">
                                <span>Total: ₹{booking.total_amount}</span>
                                <span>Advance: ₹{booking.advance_paid}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className={`px-3 py-1 rounded-lg text-xs font-semibold ${sc.bg} ${sc.text}`}>
                              {sc.label}
                            </span>
                            {booking.status === 'confirmed' && (
                              <button
                                onClick={() => setTab('payment')}
                                className="px-3 py-1.5 rounded-lg bg-gold-400 text-primary-900 text-xs font-semibold hover:bg-gold-300 transition-colors"
                              >
                                Pay Now
                              </button>
                            )}
                            {booking.status === 'pending' && (
                              <button onClick={() => cancelBooking(booking.id)} className="text-sm text-red-500 hover:text-red-700 font-medium transition-colors">
                                Cancel
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </AnimatedSection>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ── PAYMENT ── */}
        {tab === 'payment' && (
          <div>
            {loading ? (
              <div className="space-y-4">{[1].map(i => <BookingSkeleton key={i} />)}</div>
            ) : needsPayment.length === 0 ? (
              <EmptyState
                icon="scissors"
                title="No Pending Payments"
                description="Once admin approves your booking, pay the advance here via UPI."
              />
            ) : (
              <div className="space-y-6">
                {needsPayment.map(booking => {
                  const upiLink = `upi://pay?pa=${upiId}&pn=EliteBarber&am=${booking.advance_paid}&cu=INR&tn=Booking-${booking.service?.name}`;
                  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiLink)}`;

                  return (
                    <AnimatedSection key={booking.id}>
                      <div className="rounded-2xl bg-white border border-green-200 shadow-sm overflow-hidden">
                        {/* Header */}
                        <div className="bg-green-50 border-b border-green-100 px-5 py-3 flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-green-600" />
                          <span className="text-sm font-semibold text-green-700">Booking Confirmed — Pay Advance to Lock Your Slot</span>
                        </div>

                        <div className="p-5">
                          {/* Booking details */}
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                            {[
                              { label: 'Service', value: booking.service?.name || '—' },
                              { label: 'Date', value: booking.booking_date },
                              { label: 'Time', value: booking.booking_time },
                              { label: 'Booking ID', value: booking.id.slice(0, 8).toUpperCase() },
                            ].map(f => (
                              <div key={f.label} className="bg-primary-50/60 rounded-xl p-3">
                                <p className="text-[10px] font-semibold text-primary-400 uppercase tracking-wider mb-0.5">{f.label}</p>
                                <p className="text-sm font-semibold text-primary-900 truncate">{f.value}</p>
                              </div>
                            ))}
                          </div>

                          {/* Amount summary */}
                          <div className="flex gap-3 mb-6">
                            <div className="flex-1 bg-gold-50 border border-gold-200 rounded-xl p-4 text-center">
                              <p className="text-xs text-primary-400 mb-1">Pay Now (Advance 25%)</p>
                              <p className="text-2xl font-bold text-gold-700">₹{booking.advance_paid}</p>
                            </div>
                            <div className="flex-1 bg-primary-50/60 border border-primary-100 rounded-xl p-4 text-center">
                              <p className="text-xs text-primary-400 mb-1">Due at Shop</p>
                              <p className="text-2xl font-bold text-primary-700">₹{(booking.total_amount - booking.advance_paid).toFixed(0)}</p>
                            </div>
                          </div>

                          {/* UPI QR */}
                          {upiId ? (
                            <div className="flex flex-col sm:flex-row items-center gap-6 p-5 bg-primary-50/40 rounded-2xl border border-primary-100">
                              <div className="shrink-0 text-center">
                                <div className="bg-white p-2 rounded-xl border border-primary-200 inline-block">
                                  <img src={qrUrl} alt="UPI QR" className="w-44 h-44" />
                                </div>
                                <p className="text-xs text-primary-400 mt-2">Scan with any UPI app</p>
                              </div>
                              <div className="flex-1 text-center sm:text-left">
                                <p className="font-semibold text-primary-900 mb-1">UPI ID</p>
                                <div className="flex items-center gap-2 justify-center sm:justify-start mb-4">
                                  <span className="font-mono text-sm font-bold text-primary-900 bg-white px-3 py-2 rounded-lg border border-primary-200">
                                    {upiId}
                                  </span>
                                  <button
                                    onClick={() => copyUpi(booking.id)}
                                    className="p-2 rounded-lg hover:bg-white border border-transparent hover:border-primary-200 text-primary-400 hover:text-primary-600 transition-all"
                                  >
                                    {copiedId === booking.id ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                                  </button>
                                </div>
                                <div className="flex flex-wrap gap-2 justify-center sm:justify-start mb-5">
                                  {['GPay', 'PhonePe', 'Paytm', 'BHIM', 'Amazon Pay'].map(app => (
                                    <span key={app} className="px-2.5 py-1 bg-white text-primary-500 text-xs font-medium rounded-lg border border-primary-200">
                                      {app}
                                    </span>
                                  ))}
                                </div>
                                <div className="flex items-start gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-xl mb-4">
                                  <AlertCircle className="w-4 h-4 text-yellow-600 shrink-0 mt-0.5" />
                                  <p className="text-xs text-yellow-700">
                                    After payment, click "I've Paid" below. Keep your payment screenshot as proof.
                                  </p>
                                </div>
                                <button
                                  onClick={() => markPaymentDone(booking)}
                                  disabled={paymentDoneId === booking.id}
                                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-xl font-semibold text-sm hover:bg-green-700 transition-colors disabled:opacity-60"
                                >
                                  {paymentDoneId === booking.id ? (
                                    <><Check className="w-4 h-4" /> Payment Recorded!</>
                                  ) : (
                                    <><CheckCircle className="w-4 h-4" /> I've Paid ₹{booking.advance_paid}</>
                                  )}
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="p-4 rounded-xl bg-yellow-50 border border-yellow-200 text-sm text-yellow-700 text-center">
                              Pay ₹{booking.advance_paid} advance at the shop. No UPI configured yet.
                            </div>
                          )}
                        </div>
                      </div>
                    </AnimatedSection>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ── HISTORY ── */}
        {tab === 'history' && (
          <div>
            {loading ? (
              <div className="space-y-4">{[1, 2].map(i => <BookingSkeleton key={i} />)}</div>
            ) : history.length === 0 ? (
              <EmptyState icon="calendar" title="No Booking History" description="Your completed and cancelled bookings will appear here." />
            ) : (
              <div className="space-y-3">
                {history.map(booking => {
                  const sc = statusConfig[booking.status] || statusConfig.completed;
                  return (
                    <AnimatedSection key={booking.id}>
                      <div className="rounded-2xl bg-white border border-primary-100/60 p-5 opacity-80">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <h3 className="font-semibold">{booking.service?.name}</h3>
                            <div className="flex items-center gap-3 mt-1 text-sm text-primary-400">
                              <span>{booking.booking_date}</span>
                              <span>{booking.booking_time}</span>
                              <span>₹{booking.total_amount}</span>
                            </div>
                          </div>
                          <span className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize ${sc.bg} ${sc.text}`}>
                            {sc.label}
                          </span>
                        </div>
                      </div>
                    </AnimatedSection>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ── PROFILE ── */}
        {tab === 'profile' && (
          <AnimatedSection>
            <div className="rounded-2xl bg-white border border-primary-100/60 p-6 md:p-8 max-w-lg">
              <h2 className="font-semibold text-xl mb-6 flex items-center gap-2">
                <User className="w-5 h-5 text-gold-400" /> Profile
              </h2>
              <div className="space-y-5">
                {[
                  { label: 'Full Name', value: profile?.full_name || 'Not set' },
                  { label: 'Email', value: profile?.email || user?.email },
                  { label: 'Phone', value: profile?.phone || 'Not set' },
                  { label: 'Member Since', value: profile?.created_at ? format(new Date(profile.created_at), 'MMM d, yyyy') : 'N/A' },
                ].map(field => (
                  <div key={field.label}>
                    <label className="block text-xs font-semibold text-primary-400 uppercase tracking-wider mb-1">{field.label}</label>
                    <div className="px-4 py-3 bg-primary-50/50 rounded-xl text-primary-900">{field.value}</div>
                  </div>
                ))}
              </div>
              <button
                onClick={signOut}
                className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </div>
          </AnimatedSection>
        )}
      </div>
    </div>
  );
}

function BookingSkeleton() {
  return (
    <div className="rounded-2xl bg-white border border-primary-100/60 p-5">
      <div className="flex items-start gap-4">
        <Skeleton className="w-12 h-12 rounded-xl" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-60" />
        </div>
      </div>
    </div>
  );
}
