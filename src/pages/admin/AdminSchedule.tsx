import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Save, Plus, Trash2 } from 'lucide-react';
import { AnimatedSection } from '../../components/ui/AnimatedSection';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function AdminSchedule() {
  const { isAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [hours, setHours] = useState<any[]>([]);
  const [holidays, setHolidays] = useState<any[]>([]);
  const [newHoliday, setNewHoliday] = useState({ date: '', name: '' });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!isAdmin) { navigate('/dashboard'); return; }
    loadData();
  }, [isAdmin, authLoading]);

  async function loadData() {
    const { data: h } = await supabase.from('working_hours').select('*').order('day');
    const { data: hol } = await supabase.from('holidays').select('*').order('date');
    setHours(h || []);
    setHolidays(hol || []);
  }

  async function saveHours() {
    for (const h of hours) {
      await supabase.from('working_hours').update({ open_time: h.open_time, close_time: h.close_time, is_closed: h.is_closed }).eq('id', h.id);
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  async function addHoliday() {
    if (!newHoliday.date || !newHoliday.name) return;
    await supabase.from('holidays').insert({ date: newHoliday.date, name: newHoliday.name });
    setNewHoliday({ date: '', name: '' });
    loadData();
  }

  async function deleteHoliday(id: string) {
    await supabase.from('holidays').delete().eq('id', id);
    loadData();
  }

  function updateHour(index: number, field: string, value: any) {
    const updated = [...hours];
    updated[index] = { ...updated[index], [field]: value };
    setHours(updated);
  }

  if (authLoading) return null;
  if (!isAdmin) return null;

  return (
    <div>
      <AnimatedSection>
        <div className="mb-6">
          <h1 className="font-display text-2xl font-bold">Schedule</h1>
          <p className="text-primary-500 text-sm mt-1">Set working hours, breaks, and holidays.</p>
        </div>
      </AnimatedSection>

      <AnimatedSection delay={0.1}>
        <div className="rounded-2xl bg-white border border-primary-100/60 p-6 mb-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold flex items-center gap-2"><Clock className="w-5 h-5 text-gold-400" /> Working Hours</h2>
            <button onClick={saveHours} className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-gold-400 text-primary-900 rounded-xl font-semibold text-sm transition-all hover:bg-gold-300">
              <Save className="w-4 h-4" /> {saved ? 'Saved!' : 'Save'}
            </button>
          </div>
          <div className="space-y-2">
            {hours.map((h, i) => (
              <div key={h.id} className="flex items-center gap-4 p-3.5 rounded-xl bg-primary-50/50">
                <span className="w-28 text-sm font-medium shrink-0">{DAYS[h.day]}</span>
                <label className="flex items-center gap-2 text-sm cursor-pointer shrink-0">
                  <input type="checkbox" checked={h.is_closed} onChange={e => updateHour(i, 'is_closed', e.target.checked)} className="rounded border-primary-300 text-gold-400 focus:ring-gold-400/30" />
                  Closed
                </label>
                {!h.is_closed && (
                  <div className="flex items-center gap-2 text-sm">
                    <input type="time" value={h.open_time} onChange={e => updateHour(i, 'open_time', e.target.value)} className="input-field py-1.5 px-2 w-32 text-sm" />
                    <span className="text-primary-300">to</span>
                    <input type="time" value={h.close_time} onChange={e => updateHour(i, 'close_time', e.target.value)} className="input-field py-1.5 px-2 w-32 text-sm" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </AnimatedSection>

      <AnimatedSection delay={0.2}>
        <div className="rounded-2xl bg-white border border-primary-100/60 p-6">
          <h2 className="font-semibold mb-5">Holidays</h2>
          <div className="flex gap-2 mb-5">
            <input type="date" value={newHoliday.date} onChange={e => setNewHoliday({ ...newHoliday, date: e.target.value })} className="input-field py-2 flex-1 text-sm" />
            <input type="text" value={newHoliday.name} onChange={e => setNewHoliday({ ...newHoliday, name: e.target.value })} className="input-field py-2 flex-1 text-sm" placeholder="Holiday name" />
            <button onClick={addHoliday} className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-primary-900 text-white rounded-xl font-medium text-sm hover:bg-primary-800 transition-colors"><Plus className="w-4 h-4" /></button>
          </div>
          {holidays.length === 0 ? (
            <p className="text-sm text-primary-400 text-center py-6">No holidays set.</p>
          ) : (
            <div className="space-y-2">
              {holidays.map(h => (
                <div key={h.id} className="flex items-center justify-between p-3 rounded-xl bg-primary-50/50">
                  <div><span className="font-medium text-sm">{h.name}</span><span className="text-sm text-primary-400 ml-3">{h.date}</span></div>
                  <button onClick={() => deleteHoliday(h.id)} className="text-red-400 hover:text-red-600 transition-colors p-1"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          )}
        </div>
      </AnimatedSection>
    </div>
  );
}
