import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Scissors, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'framer-motion';

export function AuthPage() {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        const { error: err } = await signIn(email, password);
        if (err) { setError(err); setLoading(false); return; }
        navigate('/dashboard');
      } else {
        const { error: err } = await signUp(email, password, fullName, phone);
        if (err) { setError(err); setLoading(false); return; }
        // After signup, Supabase may require email confirmation.
        // signIn immediately so user gets a session if email confirm is off.
        const { error: loginErr } = await signIn(email, password);
        if (loginErr) {
          // Email confirmation required — show message instead of redirect
          setError('');
          setLoading(false);
          setMode('login');
          // Show a success note
          alert('Account created! Please check your email to confirm, then sign in.');
          return;
        }
        navigate('/dashboard');
      }
    } catch {
      setError('An unexpected error occurred');
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen flex items-center justify-center pt-20 pb-10 px-4 relative">
      {/* Background */}
      <div className="fixed inset-0 bg-primary-900">
        <img
          src="https://images.pexels.com/photos/30547746/pexels-photo-30547746.jpeg?auto=compress&cs=tinysrgb&w=1920"
          alt=""
          className="w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-primary-950/90 via-primary-900/80 to-primary-950/90" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-gold-400 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Scissors className="w-6 h-6 text-primary-900" />
          </div>
          <h1 className="font-display text-2xl font-bold text-white mb-2">
            {mode === 'login' ? 'Welcome Back' : 'Create Account'}
          </h1>
          <p className="text-white/40 text-sm">
            {mode === 'login' ? 'Sign in to manage your bookings' : 'Join Elite Barber for premium grooming'}
          </p>
        </div>

        <div className="rounded-2xl bg-white/[0.05] backdrop-blur-xl border border-white/10 p-6 md:p-8">
          <div className="flex bg-white/5 rounded-xl p-1 mb-6">
            <button
              onClick={() => { setMode('login'); setError(''); }}
              className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
                mode === 'login' ? 'bg-white text-primary-900 shadow-sm' : 'text-white/40 hover:text-white/70'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setMode('signup'); setError(''); }}
              className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
                mode === 'signup' ? 'bg-white text-primary-900 shadow-sm' : 'text-white/40 hover:text-white/70'
              }`}
            >
              Sign Up
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <>
                <div>
                  <label className="block text-sm font-medium mb-1.5 text-white/60">Full Name</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/20 transition-all focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400/50"
                    placeholder="John Doe"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5 text-white/60">Phone</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/20 transition-all focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400/50"
                    placeholder="(555) 123-4567"
                  />
                </div>
              </>
            )}
            <div>
              <label className="block text-sm font-medium mb-1.5 text-white/60">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/20 transition-all focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400/50"
                placeholder="you@example.com"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5 text-white/60">Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/20 transition-all focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400/50"
                placeholder="Min 6 characters"
                required
                minLength={6}
              />
            </div>
            <button type="submit" disabled={loading} className="group w-full inline-flex items-center justify-center gap-2 px-8 py-4 bg-gold-400 text-primary-900 rounded-xl font-semibold transition-all duration-300 hover:bg-gold-300 hover:shadow-lg hover:shadow-gold-400/20 disabled:opacity-60">
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                  Processing...
                </span>
              ) : (
                <>{mode === 'login' ? 'Sign In' : 'Create Account'} <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
