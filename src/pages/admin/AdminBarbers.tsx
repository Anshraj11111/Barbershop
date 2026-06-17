import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit2, Trash2, Save, X, Star } from 'lucide-react';
import { AnimatedSection } from '../../components/ui/AnimatedSection';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';

interface BarberRow {
  id: string;
  name: string;
  title: string;
  image: string;
  rating: number;
  experience: number;
  specialties: string[];
  bio: string;
  active: boolean;
}

const EMPTY: Partial<BarberRow> = {
  name: '', title: '', image: '', rating: 4.5, experience: 1,
  specialties: [], bio: '', active: true,
};

export function AdminBarbers() {
  const { isAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [barbers, setBarbers] = useState<BarberRow[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newBarber, setNewBarber] = useState<Partial<BarberRow>>(EMPTY);

  useEffect(() => {
    if (authLoading) return;
    if (!isAdmin) { navigate('/dashboard'); return; }
    fetchBarbers();
  }, [isAdmin, authLoading]);

  async function fetchBarbers() {
    const { data } = await supabase.from('barbers').select('*').order('name');
    setBarbers(data || []);
  }

  async function addBarber() {
    if (!newBarber.name) return;
    await supabase.from('barbers').insert({
      ...newBarber,
      specialties: newBarber.specialties || [],
    });
    setShowAdd(false);
    setNewBarber(EMPTY);
    fetchBarbers();
  }

  async function updateBarber(id: string, updates: Partial<BarberRow>) {
    await supabase.from('barbers').update(updates).eq('id', id);
    setEditing(null);
    fetchBarbers();
  }

  async function deleteBarber(id: string) {
    if (!confirm('Delete this barber?')) return;
    await supabase.from('barbers').delete().eq('id', id);
    fetchBarbers();
  }

  if (authLoading) return null;
  if (!isAdmin) return null;

  return (
    <div>
      <AnimatedSection>
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="font-display text-2xl font-bold">Barbers</h1>
            <p className="text-primary-500 text-sm mt-1">Manage your barber team.</p>
          </div>
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-gold-400 text-primary-900 rounded-xl font-semibold text-sm transition-all hover:bg-gold-300"
          >
            <Plus className="w-4 h-4" /> Add Barber
          </button>
        </div>
      </AnimatedSection>

      {/* Add Form */}
      {showAdd && (
        <AnimatedSection>
          <div className="rounded-2xl bg-white border border-primary-100/60 p-6 mb-6">
            <h2 className="font-semibold mb-4">New Barber</h2>
            <BarberForm
              barber={newBarber}
              onChange={setNewBarber}
              onSave={addBarber}
              onCancel={() => { setShowAdd(false); setNewBarber(EMPTY); }}
            />
          </div>
        </AnimatedSection>
      )}

      {/* Barber List */}
      <div className="space-y-4">
        {barbers.map(b => (
          <AnimatedSection key={b.id}>
            <div className="rounded-2xl bg-white border border-primary-100/60 p-5">
              {editing === b.id ? (
                <BarberForm
                  barber={b}
                  onChange={() => {}}
                  onSave={(updates) => updateBarber(b.id, updates as Partial<BarberRow>)}
                  onCancel={() => setEditing(null)}
                  isEdit
                />
              ) : (
                <div className="flex items-center gap-4">
                  {b.image ? (
                    <img src={b.image} alt={b.name} className="w-14 h-14 rounded-xl object-cover shrink-0" />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-primary-100 flex items-center justify-center shrink-0">
                      <span className="text-xl font-bold text-primary-400">{b.name[0]}</span>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold">{b.name}</h3>
                      {!b.active && <span className="px-2 py-0.5 bg-red-50 text-red-600 rounded-lg text-[11px] font-semibold">Inactive</span>}
                    </div>
                    <p className="text-sm text-primary-500">{b.title} · {b.experience} yrs exp</p>
                    <div className="flex items-center gap-3 mt-1">
                      <div className="flex items-center gap-1 text-xs text-gold-600">
                        <Star className="w-3 h-3 fill-gold-400 text-gold-400" /> {b.rating}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {b.specialties?.map(s => (
                          <span key={s} className="px-2 py-0.5 bg-primary-50 text-primary-600 rounded text-[11px]">{s}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <button onClick={() => setEditing(b.id)} className="p-2 rounded-lg hover:bg-primary-50 text-primary-400 hover:text-primary-600 transition-colors">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => deleteBarber(b.id)} className="p-2 rounded-lg hover:bg-red-50 text-primary-400 hover:text-red-600 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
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

function BarberForm({
  barber, onChange, onSave, onCancel, isEdit = false,
}: {
  barber: Partial<BarberRow>;
  onChange: (b: Partial<BarberRow>) => void;
  onSave: (b: Partial<BarberRow>) => void;
  onCancel: () => void;
  isEdit?: boolean;
}) {
  const [form, setForm] = useState<Partial<BarberRow>>(barber);
  const [specialtiesStr, setSpecialtiesStr] = useState((barber.specialties || []).join(', '));

  function handleSave() {
    const specialties = specialtiesStr.split(',').map(s => s.trim()).filter(Boolean);
    onSave({ ...form, specialties });
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label className="block text-xs font-semibold text-primary-400 uppercase tracking-wider mb-1">Name *</label>
        <input value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} className="input-field" placeholder="Marcus Rivera" />
      </div>
      <div>
        <label className="block text-xs font-semibold text-primary-400 uppercase tracking-wider mb-1">Title</label>
        <input value={form.title || ''} onChange={e => setForm({ ...form, title: e.target.value })} className="input-field" placeholder="Master Barber" />
      </div>
      <div>
        <label className="block text-xs font-semibold text-primary-400 uppercase tracking-wider mb-1">Experience (years)</label>
        <input type="number" value={form.experience || 0} onChange={e => setForm({ ...form, experience: Number(e.target.value) })} className="input-field" />
      </div>
      <div>
        <label className="block text-xs font-semibold text-primary-400 uppercase tracking-wider mb-1">Rating (1-5)</label>
        <input type="number" step="0.1" min="1" max="5" value={form.rating || 4.5} onChange={e => setForm({ ...form, rating: Number(e.target.value) })} className="input-field" />
      </div>
      <div className="md:col-span-2">
        <label className="block text-xs font-semibold text-primary-400 uppercase tracking-wider mb-1">Photo URL</label>
        <input value={form.image || ''} onChange={e => setForm({ ...form, image: e.target.value })} className="input-field" placeholder="https://..." />
      </div>
      <div className="md:col-span-2">
        <label className="block text-xs font-semibold text-primary-400 uppercase tracking-wider mb-1">Specialties (comma separated)</label>
        <input value={specialtiesStr} onChange={e => setSpecialtiesStr(e.target.value)} className="input-field" placeholder="Fades, Beard Sculpting, Hot Towel Shave" />
      </div>
      <div className="md:col-span-2">
        <label className="block text-xs font-semibold text-primary-400 uppercase tracking-wider mb-1">Bio</label>
        <textarea value={form.bio || ''} onChange={e => setForm({ ...form, bio: e.target.value })} className="input-field" rows={2} placeholder="Brief description..." />
      </div>
      <div className="md:col-span-2 flex items-center gap-4">
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input type="checkbox" checked={form.active ?? true} onChange={e => setForm({ ...form, active: e.target.checked })} className="rounded border-primary-300 text-gold-400 focus:ring-gold-400/30" />
          Active
        </label>
        <div className="flex-1" />
        <button onClick={handleSave} className="inline-flex items-center gap-2 px-5 py-2.5 bg-gold-400 text-primary-900 rounded-xl font-semibold text-sm hover:bg-gold-300 transition-colors">
          <Save className="w-4 h-4" /> {isEdit ? 'Update' : 'Save'}
        </button>
        <button onClick={onCancel} className="inline-flex items-center gap-2 px-5 py-2.5 border border-primary-200 rounded-xl font-medium text-sm hover:border-primary-400 transition-colors">
          <X className="w-4 h-4" /> Cancel
        </button>
      </div>
    </div>
  );
}
