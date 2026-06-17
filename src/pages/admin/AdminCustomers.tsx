import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { AnimatedSection } from '../../components/ui/AnimatedSection';
import { EmptyState } from '../../components/ui/EmptyState';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';

export function AdminCustomers() {
  const { isAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<any[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (authLoading) return;
    if (!isAdmin) { navigate('/dashboard'); return; }
    fetchCustomers();
  }, [isAdmin, authLoading]);

  async function fetchCustomers() {
    const { data } = await supabase.from('profiles').select('*').eq('role', 'customer').order('created_at', { ascending: false });
    setCustomers(data || []);
  }

  const filtered = search
    ? customers.filter(c => c.full_name?.toLowerCase().includes(search.toLowerCase()) || c.email?.toLowerCase().includes(search.toLowerCase()))
    : customers;

  if (authLoading) return null;
  if (!isAdmin) return null;

  return (
    <div>
      <AnimatedSection>
        <div className="mb-6">
          <h1 className="font-display text-2xl font-bold">Customers</h1>
          <p className="text-primary-500 text-sm mt-1">View customer profiles and activity.</p>
        </div>
      </AnimatedSection>

      <AnimatedSection delay={0.1}>
        <div className="relative mb-6 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-400" />
          <input type="text" placeholder="Search customers..." value={search} onChange={e => setSearch(e.target.value)} className="input-field pl-10" />
        </div>
      </AnimatedSection>

      {filtered.length === 0 ? (
        <EmptyState icon="users" title="No Customers" description="No customers match your search." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((c, i) => (
            <AnimatedSection key={c.id} delay={i * 0.03}>
              <div className="rounded-2xl bg-white border border-primary-100/60 p-5 hover:shadow-md transition-shadow">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-gold-400/10 flex items-center justify-center">
                    <span className="text-sm font-bold text-gold-600">{(c.full_name || c.email || '?')[0].toUpperCase()}</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm">{c.full_name || 'No name'}</h3>
                    <p className="text-xs text-primary-400">{c.email}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-primary-400">
                  {c.phone && <span>Phone: {c.phone}</span>}
                  <span>Joined: {new Date(c.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </AnimatedSection>
          ))}
        </div>
      )}
    </div>
  );
}
