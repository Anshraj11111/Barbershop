import { Link } from 'react-router-dom';
import { Scissors, MapPin, Phone, Mail, Instagram, ArrowUpRight } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-primary-900 text-white">
      <div className="container-app py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-14">
          <div>
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-9 h-9 bg-gold-400 rounded-lg flex items-center justify-center">
                <Scissors className="w-4 h-4 text-primary-900" />
              </div>
              <span className="font-display text-xl font-bold">Elite <span className="text-gold-400">Barber</span></span>
            </div>
            <p className="text-white/30 text-sm leading-relaxed max-w-xs">
              Premium grooming experience tailored to the modern gentleman. Where craftsmanship meets luxury.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-5 text-xs uppercase tracking-widest text-gold-400/80">Quick Links</h4>
            <div className="space-y-3">
              {[
                { to: '/services', label: 'Services' },
                { to: '/booking', label: 'Book Appointment' },
                { to: '/face-shape', label: 'Style Guide' },
                { to: '/location', label: 'Find Us' },
              ].map(link => (
                <Link key={link.to} to={link.to} className="flex items-center gap-2 text-sm text-white/40 hover:text-white transition-colors group">
                  <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-5 text-xs uppercase tracking-widest text-gold-400/80">Hours</h4>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-white/40"><span>Mon - Fri</span><span className="text-white/60">9:00 - 20:00</span></div>
              <div className="flex justify-between text-white/40"><span>Saturday</span><span className="text-white/60">9:00 - 18:00</span></div>
              <div className="flex justify-between text-white/40"><span>Sunday</span><span className="text-white/60">10:00 - 18:00</span></div>
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-5 text-xs uppercase tracking-widest text-gold-400/80">Contact</h4>
            <div className="space-y-3 text-sm text-white/40">
              <div className="flex items-start gap-2.5"><MapPin className="w-4 h-4 mt-0.5 shrink-0 text-gold-400/50" />123 Grooming Avenue, Style District, NY 10001</div>
              <div className="flex items-center gap-2.5"><Phone className="w-4 h-4 shrink-0 text-gold-400/50" />(555) 123-4567</div>
              <div className="flex items-center gap-2.5"><Mail className="w-4 h-4 shrink-0 text-gold-400/50" />hello@elitebarber.com</div>
              <div className="flex items-center gap-2.5"><Instagram className="w-4 h-4 shrink-0 text-gold-400/50" />@elitebarber</div>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-white/20">&copy; {new Date().getFullYear()} Elite Barber. All rights reserved.</p>
          <div className="flex gap-6 text-xs text-white/20">
            <span className="hover:text-white/60 cursor-pointer transition-colors">Privacy Policy</span>
            <span className="hover:text-white/60 cursor-pointer transition-colors">Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
