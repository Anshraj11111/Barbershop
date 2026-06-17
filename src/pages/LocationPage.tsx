import { MapPin, Phone, Mail, Clock, Navigation, Instagram } from 'lucide-react';
import { AnimatedSection } from '../components/ui/AnimatedSection';

export function LocationPage() {
  return (
    <div className="pt-28 pb-24">
      <div className="container-app">
        <AnimatedSection>
          <div className="text-center mb-14">
            <p className="text-gold-400 font-medium text-sm tracking-wider mb-3">FIND US</p>
            <h1 className="section-heading mb-4">Visit Elite Barber</h1>
            <p className="section-subheading mx-auto">Located in the heart of the Style District.</p>
          </div>
        </AnimatedSection>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <AnimatedSection delay={0.1} className="lg:col-span-2">
            <div className="rounded-2xl overflow-hidden border border-primary-100/60 h-full min-h-[420px] relative bg-primary-100">
              <iframe
                title="Elite Barber Location"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3022.2!2d-73.98!3d40.75!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNDDCsDQ1JzAwLjAiTiA3M8KwNTgnNDguMCJX!5e0!3m2!1sen!2sus!4v1"
                width="100%"
                height="100%"
                style={{ border: 0, minHeight: 420 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="absolute inset-0"
              />
            </div>
          </AnimatedSection>

          <AnimatedSection delay={0.2}>
            <div className="space-y-5">
              <div className="rounded-2xl bg-white border border-primary-100/60 p-6">
                <h3 className="font-semibold text-lg mb-5">Contact Details</h3>
                <div className="space-y-4">
                  {[
                    { icon: MapPin, label: 'Address', value: '123 Grooming Avenue, Style District, NY 10001' },
                    { icon: Phone, label: 'Phone', value: '(555) 123-4567' },
                    { icon: Mail, label: 'Email', value: 'hello@elitebarber.com' },
                    { icon: Instagram, label: 'Instagram', value: '@elitebarber' },
                  ].map(item => (
                    <div key={item.label} className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-gold-400/10 flex items-center justify-center shrink-0 mt-0.5">
                        <item.icon className="w-4 h-4 text-gold-400" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-primary-400 uppercase tracking-wider">{item.label}</p>
                        <p className="text-sm text-primary-700 mt-0.5">{item.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-primary-100/60 p-6">
                <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-gold-400" /> Hours
                </h3>
                <div className="space-y-2.5">
                  {[
                    { day: 'Monday - Friday', hours: '9:00 AM - 8:00 PM' },
                    { day: 'Saturday', hours: '9:00 AM - 6:00 PM' },
                    { day: 'Sunday', hours: '10:00 AM - 6:00 PM' },
                  ].map(({ day, hours }) => (
                    <div key={day} className="flex justify-between text-sm">
                      <span className="text-primary-500">{day}</span>
                      <span className="font-medium">{hours}</span>
                    </div>
                  ))}
                </div>
              </div>

              <a
                href="https://maps.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center justify-center gap-2 px-8 py-4 bg-gold-400 text-primary-900 rounded-xl font-semibold w-full transition-all duration-300 hover:bg-gold-300 hover:shadow-lg hover:shadow-gold-400/20"
              >
                <Navigation className="w-4 h-4" /> Get Directions
              </a>
            </div>
          </AnimatedSection>
        </div>
      </div>
    </div>
  );
}
