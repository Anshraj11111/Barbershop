import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, User, CreditCard, Check, ChevronLeft, ChevronRight, Scissors, QrCode, Copy } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { addDays, format, isSameDay, startOfDay } from 'date-fns';
import type { Service, Barber } from '../types';

const STEPS = ['Service', 'Barber', 'Date', 'Time', 'Details', 'Payment'];

function generateTimeSlots(open: string, close: string, interval = 30): string[] {
  const slots: string[] = [];
  const [oh, om] = open.split(':').map(Number);
  const [ch, cm] = close.split(':').map(Number);
  let minutes = oh * 60 + om;
  const endMinutes = ch * 60 + cm;
  while (minutes < endMinutes) {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    const ampm = h >= 12 ? 'PM' : 'AM';
    const dh = h > 12 ? h - 12 : h === 0 ? 12 : h;
    slots.push(`${dh}:${m.toString().padStart(2, '0')} ${ampm}`);
    minutes += interval;
  }
  return slots;
}

const TIME_SLOTS = generateTimeSlots('09:00', '20:00');
const SUNDAY_SLOTS = generateTimeSlots('10:00', '18:00');

export function BookingPage() {
  const [step, setStep] = useState(0);
  const [services, setServices] = useState<Service[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [selectedBarber, setSelectedBarber] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [upiId, setUpiId] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const navigate = useNavigate();
  const { user, profile } = useAuth();

  // Fetch services and barbers from Supabase (real UUIDs needed for FK)
  useEffect(() => {
    async function fetchData() {
      const [{ data: svcData }, { data: barberData }, { data: settingsData }] = await Promise.all([
        supabase.from('services').select('*').eq('active', true).order('sort_order'),
        supabase.from('barbers').select('*').eq('active', true).order('name'),
        supabase.from('settings').select('value').eq('key', 'upi_id').single(),
      ]);
      if (svcData && svcData.length > 0) setServices(svcData as Service[]);
      if (barberData) setBarbers(barberData as Barber[]);
      if (settingsData) setUpiId(settingsData.value || '');
      setDataLoading(false);
    }
    fetchData();
  }, []);

  // Pre-fill details from profile
  useEffect(() => {
    if (profile) {
      setName(profile.full_name || '');
      setEmail(profile.email || '');
      setPhone(profile.phone || '');
    }
  }, [profile]);

  const service = services.find(s => s.id === selectedService);
  const barber = barbers.find(b => b.id === selectedBarber);

  const dates = useMemo(() => {
    const result: Date[] = [];
    for (let i = 1; i <= 14; i++) result.push(addDays(startOfDay(new Date()), i));
    return result;
  }, []);

  const timeSlots = useMemo(() => {
    if (!selectedDate) return [];
    return selectedDate.getDay() === 0 ? SUNDAY_SLOTS : TIME_SLOTS;
  }, [selectedDate]);

  const advanceAmount = service ? Math.round(service.price * 0.25 * 100) / 100 : 0;
  const dueAtService = service ? Math.round((service.price - advanceAmount) * 100) / 100 : 0;

  async function handleBooking() {
    if (!user || !service || !selectedDate || !selectedTime) return;
    setLoading(true);
    setBookingError(null);
    try {
      const { data, error } = await supabase.from('bookings').insert({
        customer_id: user.id,
        service_id: service.id,
        barber_id: selectedBarber || null,
        booking_date: format(selectedDate, 'yyyy-MM-dd'),
        booking_time: selectedTime,
        status: 'pending',
        advance_paid: advanceAmount,
        total_amount: service.price,
        customer_name: name,
        customer_email: email,
        customer_phone: phone,
        notes,
      }).select('id').single();
      if (error) throw error;
      setBookingId(data.id);
      setConfirmed(true);
    } catch (err: any) {
      setBookingError(err?.message || 'Booking failed. Please try again.');
    }
    setLoading(false);
  }

  function canProceed(): boolean {
    switch (step) {
      case 0: return !!selectedService;
      case 1: return true;
      case 2: return !!selectedDate;
      case 3: return !!selectedTime;
      case 4: return !!name && !!email;
      case 5: return true;
      default: return false;
    }
  }

  function resetBooking() {
    setConfirmed(false);
    setStep(0);
    setSelectedService(null);
    setSelectedBarber(null);
    setSelectedDate(null);
    setSelectedTime(null);
    setName(profile?.full_name || '');
    setEmail(profile?.email || '');
    setPhone(profile?.phone || '');
    setNotes('');
    setBookingError(null);
  }

  if (!user) {
    return (
      <div className="pt-28 pb-24">
        <div className="container-app text-center">
          <div className="max-w-md mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-gold-400/10 flex items-center justify-center mx-auto mb-5">
              <Scissors className="w-7 h-7 text-gold-400" />
            </div>
            <h2 className="font-display text-2xl font-bold mb-3">Sign In Required</h2>
            <p className="text-primary-500 mb-6">Please sign in to book an appointment.</p>
            <button onClick={() => navigate('/auth')} className="group inline-flex items-center justify-center gap-2 px-8 py-4 bg-gold-400 text-primary-900 rounded-xl font-semibold transition-all duration-300 hover:bg-gold-300">
              Sign In <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (confirmed) {
    return (
      <div className="pt-28 pb-24">
        <div className="container-app">
          <div className="max-w-lg mx-auto text-center">
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 20 }}>
              <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
                <Check className="w-10 h-10 text-green-600" />
              </div>
            </motion.div>
            <h2 className="font-display text-3xl font-bold mb-3">Booking Confirmed!</h2>
            <p className="text-primary-500 mb-8">Your appointment has been submitted successfully.</p>
            <div className="rounded-2xl bg-white border border-primary-100/60 p-6 text-left mb-8">
              <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-primary-400">Booking ID</span><span className="font-mono font-semibold">{bookingId?.slice(0, 8).toUpperCase()}</span></div>
                <div className="h-px bg-primary-100" />
                <div className="flex justify-between"><span className="text-primary-400">Service</span><span className="font-medium">{service?.name}</span></div>
                <div className="flex justify-between"><span className="text-primary-400">Date</span><span className="font-medium">{selectedDate && format(selectedDate, 'MMMM d, yyyy')}</span></div>
                <div className="flex justify-between"><span className="text-primary-400">Time</span><span className="font-medium">{selectedTime}</span></div>
                {barber && <div className="flex justify-between"><span className="text-primary-400">Barber</span><span className="font-medium">{barber.name}</span></div>}
                <div className="h-px bg-primary-100" />
                <div className="flex justify-between"><span className="text-primary-400">Advance Paid</span><span className="font-semibold text-gold-600">₹{advanceAmount.toFixed(2)}</span></div>
                <div className="flex justify-between"><span className="text-primary-400">Due at Service</span><span className="font-medium">₹{dueAtService.toFixed(2)}</span></div>
              </div>
            </div>
            <div className="flex gap-3 justify-center">
              <button onClick={() => navigate('/dashboard')} className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary-900 text-white rounded-xl font-medium transition-all hover:bg-primary-800">
                View Dashboard
              </button>
              <button onClick={resetBooking} className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-primary-200 rounded-xl font-medium hover:border-primary-400 transition-colors">
                Book Another
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-24">
      <div className="container-app">
        <div className="text-center mb-10">
          <h1 className="section-heading mb-3">Book Appointment</h1>
          <p className="section-subheading mx-auto">Complete each step to confirm your booking.</p>
        </div>

        <div className="max-w-3xl mx-auto">
          {/* Progress */}
          <div className="mb-10">
            <div className="flex items-center justify-between">
              {STEPS.map((s, i) => (
                <div key={s} className="flex items-center">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                    i < step ? 'bg-gold-400 text-primary-900' :
                    i === step ? 'bg-primary-900 text-white ring-4 ring-gold-400/20' :
                    'bg-primary-100 text-primary-400'
                  }`}>
                    {i < step ? <Check className="w-4 h-4" /> : i + 1}
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className={`w-6 md:w-12 h-0.5 mx-0.5 transition-colors duration-300 ${i < step ? 'bg-gold-400' : 'bg-primary-100'}`} />
                  )}
                </div>
              ))}
            </div>
            <div className="hidden md:flex justify-between mt-2">
              {STEPS.map((s, i) => (
                <span key={s} className={`text-[11px] font-medium transition-colors ${i <= step ? 'text-primary-900' : 'text-primary-400'}`}>{s}</span>
              ))}
            </div>
            <p className="md:hidden text-sm font-medium text-primary-600 text-center mt-2">Step {step + 1}: {STEPS[step]}</p>
          </div>

          {/* Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="rounded-2xl bg-white border border-primary-100/60 p-6 md:p-8"
            >
              {step === 0 && (
                <div>
                  <h2 className="font-semibold text-xl mb-6 flex items-center gap-2"><Scissors className="w-5 h-5 text-gold-400" /> Select Service</h2>
                  {dataLoading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {[1,2,3,4].map(i => (
                        <div key={i} className="h-20 rounded-xl bg-primary-50 animate-pulse" />
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {services.map(s => (
                        <button
                          key={s.id}
                          onClick={() => setSelectedService(s.id)}
                          className={`p-4 rounded-xl border text-left transition-all duration-200 flex items-center gap-4 ${
                            selectedService === s.id
                              ? 'border-gold-400 bg-gold-50/50 shadow-sm ring-1 ring-gold-400/20'
                              : 'border-primary-200 hover:border-primary-300 hover:bg-primary-50/50'
                          }`}
                        >
                          {s.image && (
                            <img src={s.image} alt={s.name} className="w-14 h-14 rounded-lg object-cover shrink-0" />
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-0.5">
                              <h3 className="font-semibold text-sm truncate">{s.name}</h3>
                              <span className="text-sm font-bold text-gold-600 ml-2">₹{s.price}</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-primary-400">
                              <Clock className="w-3 h-3" /> {s.duration} min
                              {s.popular && <span className="px-1.5 py-0.5 bg-gold-100 text-gold-700 rounded font-medium">Popular</span>}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {step === 1 && (
                <div>
                  <h2 className="font-semibold text-xl mb-6 flex items-center gap-2"><User className="w-5 h-5 text-gold-400" /> Choose Barber</h2>
                  <button
                    onClick={() => setSelectedBarber(null)}
                    className={`w-full p-4 rounded-xl border text-left mb-3 transition-all ${
                      selectedBarber === null ? 'border-gold-400 bg-gold-50/50 ring-1 ring-gold-400/20' : 'border-primary-200 hover:border-primary-300'
                    }`}
                  >
                    <span className="font-semibold">No Preference</span>
                    <span className="text-sm text-primary-400 ml-2">First available barber</span>
                  </button>
                  <div className="space-y-3">
                    {barbers.map(b => (
                      <button
                        key={b.id}
                        onClick={() => setSelectedBarber(b.id)}
                        className={`w-full p-4 rounded-xl border text-left flex items-center gap-4 transition-all ${
                          selectedBarber === b.id ? 'border-gold-400 bg-gold-50/50 ring-1 ring-gold-400/20' : 'border-primary-200 hover:border-primary-300'
                        }`}
                      >
                        {b.image && (
                          <img src={b.image} alt={b.name} className="w-12 h-12 rounded-xl object-cover shrink-0" />
                        )}
                        <div className="flex-1">
                          <h3 className="font-semibold">{b.name}</h3>
                          <p className="text-sm text-primary-500">{b.title} &middot; {b.experience} yrs</p>
                        </div>
                        <div className="text-sm font-semibold text-gold-600 flex items-center gap-1">{b.rating} <span className="text-gold-400">&#9733;</span></div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <h2 className="font-semibold text-xl mb-6 flex items-center gap-2"><Calendar className="w-5 h-5 text-gold-400" /> Select Date</h2>
                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                    {dates.map(date => {
                      const isSelected = selectedDate && isSameDay(date, selectedDate);
                      return (
                        <button
                          key={date.toISOString()}
                          onClick={() => { setSelectedDate(date); setSelectedTime(null); }}
                          className={`p-3 rounded-xl border text-center transition-all duration-200 ${
                            isSelected ? 'border-gold-400 bg-gold-50/50 ring-1 ring-gold-400/20' : 'border-primary-200 hover:border-primary-300'
                          }`}
                        >
                          <div className="text-[11px] text-primary-400">{format(date, 'EEE')}</div>
                          <div className={`text-lg font-semibold ${isSelected ? 'text-gold-600' : ''}`}>{format(date, 'd')}</div>
                          <div className="text-[11px] text-primary-400">{format(date, 'MMM')}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <h2 className="font-semibold text-xl mb-6 flex items-center gap-2"><Clock className="w-5 h-5 text-gold-400" /> Select Time</h2>
                  {selectedDate && (
                    <p className="text-sm text-primary-500 mb-4 bg-primary-50 px-4 py-2 rounded-lg inline-flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5" /> {format(selectedDate, 'EEEE, MMMM d')}
                    </p>
                  )}
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                    {timeSlots.map(slot => (
                      <button
                        key={slot}
                        onClick={() => setSelectedTime(slot)}
                        className={`p-3 rounded-xl border text-sm font-medium text-center transition-all duration-200 ${
                          selectedTime === slot
                            ? 'border-gold-400 bg-gold-50/50 text-gold-700 ring-1 ring-gold-400/20'
                            : 'border-primary-200 hover:border-primary-300 text-primary-600'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 4 && (
                <div>
                  <h2 className="font-semibold text-xl mb-6">Your Details</h2>
                  <div className="space-y-4 max-w-md">
                    <div>
                      <label className="block text-sm font-medium mb-1.5">Full Name <span className="text-red-400">*</span></label>
                      <input type="text" value={name} onChange={e => setName(e.target.value)} className="input-field" placeholder="John Doe" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5">Email <span className="text-red-400">*</span></label>
                      <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="input-field" placeholder="you@example.com" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5">Phone</label>
                      <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} className="input-field" placeholder="(555) 123-4567" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5">Notes</label>
                      <textarea value={notes} onChange={e => setNotes(e.target.value)} className="input-field" rows={3} placeholder="Any special requests..." />
                    </div>
                  </div>
                </div>
              )}

              {step === 5 && (
                <div>
                  <h2 className="font-semibold text-xl mb-6 flex items-center gap-2"><CreditCard className="w-5 h-5 text-gold-400" /> Confirm & Pay</h2>
                  <div className="space-y-4 mb-8">
                    {/* Booking summary */}
                    <div className="p-5 rounded-xl bg-primary-50/80 space-y-2.5">
                      <div className="flex justify-between text-sm"><span className="text-primary-400">Service</span><span className="font-medium">{service?.name}</span></div>
                      {barber && <div className="flex justify-between text-sm"><span className="text-primary-400">Barber</span><span className="font-medium">{barber.name}</span></div>}
                      {!selectedBarber && <div className="flex justify-between text-sm"><span className="text-primary-400">Barber</span><span className="font-medium text-primary-400">No preference</span></div>}
                      <div className="flex justify-between text-sm"><span className="text-primary-400">Date</span><span className="font-medium">{selectedDate && format(selectedDate, 'MMM d, yyyy')}</span></div>
                      <div className="flex justify-between text-sm"><span className="text-primary-400">Time</span><span className="font-medium">{selectedTime}</span></div>
                      <div className="flex justify-between text-sm"><span className="text-primary-400">Duration</span><span className="font-medium">{service?.duration} min</span></div>
                      <div className="flex justify-between text-sm"><span className="text-primary-400">Customer</span><span className="font-medium">{name}</span></div>
                    </div>

                    {/* Amount */}
                    <div className="p-5 rounded-xl bg-gold-50 border border-gold-200">
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-primary-500">Total Amount</span>
                        <span className="font-semibold">₹{service?.price.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-primary-500">Advance (25%)</span>
                        <span className="text-lg font-bold text-gold-700">₹{advanceAmount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-primary-500">Due at Appointment</span>
                        <span className="font-medium">₹{dueAtService.toFixed(2)}</span>
                      </div>
                    </div>

                    {/* UPI QR Payment */}
                    {upiId ? (
                      <div className="p-5 rounded-xl border border-primary-200 bg-white">
                        <h3 className="font-semibold text-sm mb-4 flex items-center gap-2">
                          <QrCode className="w-4 h-4 text-gold-400" /> Pay ₹{advanceAmount.toFixed(2)} via UPI
                        </h3>
                        <div className="flex flex-col sm:flex-row items-center gap-6">
                          {/* QR Code */}
                          <div className="shrink-0">
                            <img
                              src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(`upi://pay?pa=${upiId}&pn=EliteBarber&am=${advanceAmount.toFixed(2)}&cu=INR&tn=Booking-${service?.name}`)}`}
                              alt="UPI QR Code"
                              className="w-40 h-40 rounded-xl border border-primary-100 bg-white p-1"
                            />
                          </div>
                          <div className="flex-1 text-center sm:text-left">
                            <p className="text-xs text-primary-400 mb-2">Scan with any UPI app</p>
                            <div className="flex items-center gap-2 justify-center sm:justify-start mb-3">
                              <span className="font-mono text-sm font-semibold text-primary-900 bg-primary-50 px-3 py-1.5 rounded-lg border border-primary-200">
                                {upiId}
                              </span>
                              <button
                                onClick={() => { navigator.clipboard.writeText(upiId); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
                                className="p-1.5 rounded-lg hover:bg-primary-100 text-primary-400 hover:text-primary-600 transition-colors"
                                title="Copy UPI ID"
                              >
                                {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                              </button>
                            </div>
                            <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                              {['GPay', 'PhonePe', 'Paytm', 'BHIM'].map(app => (
                                <span key={app} className="px-2.5 py-1 bg-primary-50 text-primary-500 text-xs font-medium rounded-lg border border-primary-100">
                                  {app}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                        <p className="text-xs text-primary-400 mt-4 text-center">
                          After payment, click "Confirm Booking" below. Show screenshot to barber if needed.
                        </p>
                      </div>
                    ) : (
                      <div className="p-4 rounded-xl bg-primary-50 border border-primary-200 text-sm text-primary-500 text-center">
                        Pay ₹{advanceAmount.toFixed(2)} advance at the shop.
                      </div>
                    )}

                    {bookingError && (
                      <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-600">
                        {bookingError}
                      </div>
                    )}

                    <p className="text-xs text-primary-400 leading-relaxed">
                      By proceeding, you confirm your booking. 25% advance is required to hold your slot.
                    </p>
                  </div>

                  <button
                    onClick={handleBooking}
                    disabled={loading}
                    className="group w-full inline-flex items-center justify-center gap-2 px-8 py-4 bg-gold-400 text-primary-900 rounded-xl font-semibold text-base transition-all duration-300 hover:bg-gold-300 hover:shadow-lg hover:shadow-gold-400/20 disabled:opacity-60"
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                        Processing...
                      </span>
                    ) : (
                      <><Check className="w-4 h-4" /> Confirm Booking</>
                    )}
                  </button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Nav buttons */}
          <div className="flex justify-between mt-6">
            <button
              onClick={() => setStep(step - 1)}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-primary-200 text-sm font-medium hover:border-primary-400 transition-colors ${step === 0 ? 'invisible' : ''}`}
            >
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
            {step < 5 && (
              <button
                onClick={() => setStep(step + 1)}
                disabled={!canProceed()}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-gold-400 text-primary-900 rounded-xl font-semibold text-sm transition-all hover:bg-gold-300 disabled:opacity-40 disabled:hover:bg-gold-400"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
