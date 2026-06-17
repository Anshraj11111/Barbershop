import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Mail, MessageSquare, CheckCircle } from 'lucide-react';
import { AnimatedSection } from '../../components/ui/AnimatedSection';
import { useAuth } from '../../contexts/AuthContext';

export function AdminNotifications() {
  const { isAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (authLoading) return;
    if (!isAdmin) { navigate('/dashboard'); return; }
  }, [isAdmin, authLoading]);

  if (authLoading || !isAdmin) return null;

  const notificationTypes = [
    { icon: Mail, title: 'Email Confirmations', description: 'Automatically send booking confirmation emails to customers when appointments are booked.', enabled: true },
    { icon: MessageSquare, title: 'WhatsApp Notifications', description: 'Send WhatsApp messages for booking confirmations and reminders.', enabled: false },
    { icon: Bell, title: 'Appointment Reminders', description: 'Send reminders 24 hours and 2 hours before scheduled appointments.', enabled: true },
    { icon: CheckCircle, title: 'Completion Notifications', description: 'Notify customers when their appointment is completed and request reviews.', enabled: false },
  ];

  return (
    <div>
      <AnimatedSection>
        <div className="mb-6">
          <h1 className="font-display text-2xl font-bold">Notifications</h1>
          <p className="text-primary-500 text-sm mt-1">Configure notification preferences for your customers.</p>
        </div>
      </AnimatedSection>

      <div className="space-y-4">
        {notificationTypes.map((n, i) => (
          <AnimatedSection key={n.title} delay={i * 0.05}>
            <div className="rounded-2xl bg-white border border-primary-100/60 p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-gold-400/10 flex items-center justify-center shrink-0">
                    <n.icon className="w-5 h-5 text-gold-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm">{n.title}</h3>
                    <p className="text-xs text-primary-400 mt-0.5 leading-relaxed">{n.description}</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input type="checkbox" defaultChecked={n.enabled} className="sr-only peer" />
                  <div className="w-11 h-6 bg-primary-200 peer-focus:ring-2 peer-focus:ring-gold-400/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-primary-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gold-400" />
                </label>
              </div>
            </div>
          </AnimatedSection>
        ))}
      </div>
    </div>
  );
}
