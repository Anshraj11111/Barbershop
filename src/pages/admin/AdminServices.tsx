import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit2, Trash2, Save, X } from 'lucide-react';
import { AnimatedSection } from '../../components/ui/AnimatedSection';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';

interface ServiceRow {
  id: string;
  name: string;
  description: string;
  duration: number;
  price: number;
  category: string;
  popular: boolean;
  active: boolean;
  image: string;
}

const CATEGORIES = ['Haircuts', 'Beard', 'Shaves', 'Color', 'Treatments', 'Packages'];

export function AdminServices() {
  const { isAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [newService, setNewService] = useState<Partial<ServiceRow>>({
    name: '', description: '', duration: 30, price: 0, category: 'Haircuts', popular: false, active: true, image: '',
  });
  const [showAdd, setShowAdd] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!isAdmin) { navigate('/dashboard'); return; }
    fetchServices();
  }, [isAdmin, authLoading]);

  async function fetchServices() {
    const { data } = await supabase.from('services').select('*').order('sort_order');
    setServices(data || []);
  }

  async function addService() {
    if (!newService.name) return;
    await supabase.from('services').insert({ ...newService, sort_order: services.length });
    setShowAdd(false);
    setNewService({ name: '', description: '', duration: 30, price: 0, category: 'Haircuts', popular: false, active: true, image: '' });
    fetchServices();
  }

  async function updateService(id: string, updates: Partial<ServiceRow>) {
    await supabase.from('services').update(updates).eq('id', id);
    setEditing(null);
    fetchServices();
  }

  async function deleteService(id: string) {
    await supabase.from('services').delete().eq('id', id);
    fetchServices();
  }

  if (authLoading) return null;
  if (!isAdmin) return null;

  return (
    <div>
      <AnimatedSection>
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="font-display text-2xl font-bold">Services</h1>
            <p className="text-primary-500 text-sm mt-1">Add, edit, and manage your services.</p>
          </div>
          <button onClick={() => setShowAdd(!showAdd)} className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-gold-400 text-primary-900 rounded-xl font-semibold text-sm transition-all hover:bg-gold-300">
            <Plus className="w-4 h-4" /> Add
          </button>
        </div>
      </AnimatedSection>

      {showAdd && (
        <AnimatedSection>
          <div className="rounded-2xl bg-white border border-primary-100/60 p-6 mb-6">
            <h2 className="font-semibold mb-4">New Service</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><label className="block text-xs font-semibold text-primary-400 uppercase tracking-wider mb-1">Name</label><input value={newService.name} onChange={e => setNewService({ ...newService, name: e.target.value })} className="input-field" /></div>
              <div><label className="block text-xs font-semibold text-primary-400 uppercase tracking-wider mb-1">Category</label><select value={newService.category} onChange={e => setNewService({ ...newService, category: e.target.value })} className="input-field">{CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
              <div><label className="block text-xs font-semibold text-primary-400 uppercase tracking-wider mb-1">Duration (min)</label><input type="number" value={newService.duration} onChange={e => setNewService({ ...newService, duration: Number(e.target.value) })} className="input-field" /></div>
              <div><label className="block text-xs font-semibold text-primary-400 uppercase tracking-wider mb-1">Price (₹)</label><input type="number" value={newService.price} onChange={e => setNewService({ ...newService, price: Number(e.target.value) })} className="input-field" /></div>
              <div className="md:col-span-2"><label className="block text-xs font-semibold text-primary-400 uppercase tracking-wider mb-1">Description</label><textarea value={newService.description} onChange={e => setNewService({ ...newService, description: e.target.value })} className="input-field" rows={2} /></div>
            </div>
            <div className="flex gap-2 mt-4">
              <button onClick={addService} className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-gold-400 text-primary-900 rounded-xl font-semibold text-sm hover:bg-gold-300 transition-colors"><Save className="w-4 h-4" /> Save</button>
              <button onClick={() => setShowAdd(false)} className="inline-flex items-center justify-center gap-2 px-5 py-2.5 border border-primary-200 rounded-xl font-medium text-sm hover:border-primary-400 transition-colors"><X className="w-4 h-4" /> Cancel</button>
            </div>
          </div>
        </AnimatedSection>
      )}

      <div className="space-y-3">
        {services.map(s => (
          <AnimatedSection key={s.id}>
            <div className="rounded-2xl bg-white border border-primary-100/60 p-5">
              {editing === s.id ? (
                <EditForm service={s} onSave={updates => updateService(s.id, updates)} onCancel={() => setEditing(null)} />
              ) : (
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-sm">{s.name}</h3>
                      {s.popular && <span className="px-2 py-0.5 bg-gold-50 text-gold-700 rounded-lg text-[11px] font-semibold">Popular</span>}
                      {!s.active && <span className="px-2 py-0.5 bg-red-50 text-red-600 rounded-lg text-[11px] font-semibold">Inactive</span>}
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-primary-400">
                      <span>{s.category}</span><span>{s.duration} min</span><span className="font-medium text-primary-700">₹{s.price}</span>
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    <button onClick={() => setEditing(s.id)} className="p-2 rounded-lg hover:bg-primary-50 text-primary-400 hover:text-primary-600 transition-colors"><Edit2 className="w-4 h-4" /></button>
                    <button onClick={() => deleteService(s.id)} className="p-2 rounded-lg hover:bg-red-50 text-primary-400 hover:text-red-600 transition-colors"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              )}
            </div>
          </AnimatedSection>
        ))}
      </div>
    </div>
  );
}

function EditForm({ service, onSave, onCancel }: { service: ServiceRow; onSave: (u: Partial<ServiceRow>) => void; onCancel: () => void }) {
  const [form, setForm] = useState(service);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      <div><label className="block text-[11px] font-semibold text-primary-400 uppercase mb-1">Name</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="input-field py-2 text-sm" /></div>
      <div><label className="block text-[11px] font-semibold text-primary-400 uppercase mb-1">Category</label><select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="input-field py-2 text-sm">{CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
      <div><label className="block text-[11px] font-semibold text-primary-400 uppercase mb-1">Duration</label><input type="number" value={form.duration} onChange={e => setForm({ ...form, duration: Number(e.target.value) })} className="input-field py-2 text-sm" /></div>
      <div><label className="block text-[11px] font-semibold text-primary-400 uppercase mb-1">Price (₹)</label><input type="number" value={form.price} onChange={e => setForm({ ...form, price: Number(e.target.value) })} className="input-field py-2 text-sm" /></div>
      <div className="md:col-span-2 flex items-center gap-4">
        <label className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked={form.popular} onChange={e => setForm({ ...form, popular: e.target.checked })} className="rounded border-primary-300 text-gold-400 focus:ring-gold-400/30" /> Popular</label>
        <label className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked={form.active} onChange={e => setForm({ ...form, active: e.target.checked })} className="rounded border-primary-300 text-gold-400 focus:ring-gold-400/30" /> Active</label>
        <div className="flex-1" />
        <button onClick={() => onSave(form)} className="inline-flex items-center gap-1.5 px-4 py-2 bg-gold-400 text-primary-900 rounded-lg text-xs font-semibold hover:bg-gold-300 transition-colors"><Save className="w-3 h-3" /> Save</button>
        <button onClick={onCancel} className="inline-flex items-center gap-1.5 px-4 py-2 border border-primary-200 rounded-lg text-xs font-medium hover:border-primary-400 transition-colors"><X className="w-3 h-3" /> Cancel</button>
      </div>
    </div>
  );
}
