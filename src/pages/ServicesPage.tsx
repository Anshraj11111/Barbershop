import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, ArrowRight, ChevronRight } from 'lucide-react';
import { AnimatedSection, AnimatedStagger, FadeInItem } from '../components/ui/AnimatedSection';
import { SERVICES } from '../lib/data';

const CATEGORIES = ['All', 'Haircuts', 'Beard', 'Shaves', 'Color', 'Treatments', 'Packages'];

export function ServicesPage() {
  const [category, setCategory] = useState('All');
  const filtered = category === 'All' ? SERVICES : SERVICES.filter(s => s.category === category);

  return (
    <div className="pt-28 pb-24">
      <div className="container-app">
        <AnimatedSection>
          <div className="text-center mb-14">
            <p className="text-gold-400 font-medium text-sm tracking-wider mb-3">SERVICES</p>
            <h1 className="section-heading mb-4">Premium Grooming</h1>
            <p className="section-subheading mx-auto">Each service is a masterpiece, delivered with precision and care.</p>
          </div>
        </AnimatedSection>

        <AnimatedSection delay={0.1}>
          <div className="flex flex-wrap justify-center gap-2 mb-12">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                  category === cat
                    ? 'bg-primary-900 text-white shadow-md shadow-primary-900/20'
                    : 'bg-white border border-primary-200 text-primary-500 hover:text-primary-900 hover:border-primary-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </AnimatedSection>

        <AnimatedStagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map(service => (
            <FadeInItem key={service.id}>
              <Link to="/booking" className="group block">
                <div className="relative rounded-2xl overflow-hidden bg-white border border-primary-100/60 transition-all duration-500 hover:shadow-xl hover:shadow-primary-900/5 hover:-translate-y-1 h-full flex flex-col">
                  <div className="relative h-52 overflow-hidden">
                    <img src={service.image} alt={service.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    <div className="absolute inset-0 bg-gradient-to-t from-primary-950/50 via-transparent to-transparent" />
                    {service.popular && (
                      <div className="absolute top-3 left-3 px-3 py-1 bg-gold-400 rounded-full text-xs font-semibold text-primary-900">
                        Popular
                      </div>
                    )}
                    <div className="absolute bottom-3 right-3 px-3 py-1.5 bg-white/90 backdrop-blur-sm rounded-lg text-sm font-bold text-primary-900">
                      ₹{service.price}
                    </div>
                  </div>
                  <div className="p-5 flex flex-col flex-1">
                    <span className="text-[11px] font-semibold text-gold-600 uppercase tracking-wider mb-1">{service.category}</span>
                    <h3 className="font-semibold text-lg mb-2 group-hover:text-gold-600 transition-colors">{service.name}</h3>
                    <p className="text-sm text-primary-500 leading-relaxed mb-4 flex-1">{service.description}</p>
                    <div className="flex items-center justify-between pt-4 border-t border-primary-100">
                      <div className="flex items-center gap-1.5 text-sm text-primary-400">
                        <Clock className="w-3.5 h-3.5" /> {service.duration} min
                      </div>
                      <span className="text-sm font-medium text-gold-600 group-hover:gap-2 flex items-center gap-1 transition-all">
                        Book <ChevronRight className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            </FadeInItem>
          ))}
        </AnimatedStagger>

        <AnimatedSection className="mt-20">
          <div className="relative rounded-3xl overflow-hidden bg-primary-900 p-10 md:p-14 text-center">
            <div className="absolute inset-0">
              <img src="https://images.pexels.com/photos/6876708/pexels-photo-6876708.jpeg?auto=compress&cs=tinysrgb&w=1920" alt="Style guide" className="w-full h-full object-cover opacity-15" />
            </div>
            <div className="absolute top-0 right-0 w-96 h-96 bg-gold-400/10 rounded-full blur-3xl" />
            <div className="relative">
              <h3 className="font-display text-2xl md:text-3xl font-bold text-white mb-3">Not Sure What You Need?</h3>
              <p className="text-white/50 mb-8 max-w-md mx-auto">Try our Face Shape Style Guide to get personalized hairstyle recommendations.</p>
              <Link to="/face-shape" className="group inline-flex items-center justify-center gap-2 px-8 py-4 bg-gold-400 text-primary-900 rounded-xl font-semibold transition-all duration-300 hover:bg-gold-300">
                Try Style Guide <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </div>
        </AnimatedSection>
      </div>
    </div>
  );
}
