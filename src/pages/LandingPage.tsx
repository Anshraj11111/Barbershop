import { Link } from 'react-router-dom';
import { ArrowRight, Star, Clock, Shield, Award, ChevronRight, MapPin, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { AnimatedSection, AnimatedStagger, FadeInItem } from '../components/ui/AnimatedSection';
import { SERVICES, BARBERS, TESTIMONIALS, STATS, GALLERY_IMAGES } from '../lib/data';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

export function LandingPage() {
  return (
    <div className="overflow-hidden">
      <HeroSection />
      <LogoStrip />
      <FeaturedServices />
      <WhyChooseUs />
      <BarbersSection />
      <TestimonialsSection />
      <GallerySection />
      <StatsSection />
      <CTASection />
    </div>
  );
}

function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-primary-900">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src="https://images.pexels.com/photos/1813350/pexels-photo-1813350.jpeg?auto=compress&cs=tinysrgb&w=1920"
          alt="Premium barber shop"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-primary-950/95 via-primary-900/85 to-primary-900/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-primary-950 via-transparent to-transparent" />
      </div>

      <div className="relative container-app pt-32 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-pulse" />
              <span className="text-sm font-medium text-white/70">Now accepting online bookings</span>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.3 }}
              className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-[1.05] mb-6"
            >
              Crafted for
              <br />
              <span className="text-gold-400">Gentlemen</span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.4 }}
              className="text-lg text-white/60 max-w-lg mb-10 leading-relaxed"
            >
              Premium grooming experience where precision meets luxury. Expert barbers, finest products, seamless booking.
            </motion.p>

            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.5 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <Link to="/booking" className="group inline-flex items-center justify-center gap-2 px-8 py-4 bg-gold-400 text-primary-900 rounded-xl font-semibold text-base transition-all duration-300 hover:bg-gold-300 hover:shadow-lg hover:shadow-gold-400/20 active:scale-[0.98]">
                Book Appointment
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link to="/services" className="inline-flex items-center justify-center gap-2 px-8 py-4 border border-white/15 text-white rounded-xl font-medium text-base transition-all duration-300 hover:bg-white/5 hover:border-white/30">
                Explore Services
              </Link>
            </motion.div>

            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.6 }}
              className="flex items-center gap-8 mt-14 pt-8 border-t border-white/10"
            >
              <div>
                <div className="text-3xl font-bold text-white">15+</div>
                <div className="text-sm text-white/40 mt-0.5">Years</div>
              </div>
              <div className="w-px h-10 bg-white/10" />
              <div>
                <div className="text-3xl font-bold text-white">12K+</div>
                <div className="text-sm text-white/40 mt-0.5">Clients</div>
              </div>
              <div className="w-px h-10 bg-white/10" />
              <div className="flex items-center gap-1.5">
                <div className="text-3xl font-bold text-white">4.9</div>
                <Star className="w-5 h-5 text-gold-400 fill-gold-400" />
              </div>
            </motion.div>
          </div>

          {/* Right side floating card */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.7, duration: 0.8 }}
            className="hidden lg:block"
          >
            <div className="relative">
              <div className="absolute -inset-4 bg-gold-400/5 rounded-3xl blur-2xl" />
              <div className="relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-full bg-gold-400/20 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-gold-400" />
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm">Next Available Slot</p>
                    <p className="text-white/40 text-xs">Today, 2:30 PM</p>
                  </div>
                </div>
                {SERVICES.filter(s => s.popular).slice(0, 3).map(s => (
                  <div key={s.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                    <div className="flex items-center gap-3">
                      <img src={s.image} alt={s.name} className="w-10 h-10 rounded-lg object-cover" />
                      <div>
                        <p className="text-white text-sm font-medium">{s.name}</p>
                        <p className="text-white/40 text-xs">{s.duration} min</p>
                      </div>
                    </div>
                    <span className="text-gold-400 font-semibold text-sm">₹{s.price}</span>
                  </div>
                ))}
                <Link to="/booking" className="block w-full py-3 text-center rounded-xl bg-gold-400/10 border border-gold-400/20 text-gold-400 text-sm font-medium hover:bg-gold-400/20 transition-colors">
                  Book Now
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
      >
        <div className="w-5 h-8 rounded-full border border-white/20 flex items-start justify-center p-1">
          <div className="w-1 h-2 rounded-full bg-white/40" />
        </div>
      </motion.div>
    </section>
  );
}

function LogoStrip() {
  const brands = ['GQ', 'Esquire', 'Vogue', 'Allure', 'Men\'s Health'];
  return (
    <section className="py-10 border-b border-primary-100">
      <div className="container-app">
        <p className="text-center text-xs text-primary-400 uppercase tracking-widest mb-6">Featured In</p>
        <div className="flex items-center justify-center gap-8 md:gap-16">
          {brands.map(b => (
            <span key={b} className="text-primary-200 font-display text-lg md:text-xl font-bold tracking-wider">{b}</span>
          ))}
        </div>
      </div>
    </section>
  );
}

function FeaturedServices() {
  const featured = SERVICES.filter(s => s.popular);

  return (
    <section className="py-24 md:py-32">
      <div className="container-app">
        <AnimatedSection>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div>
              <p className="text-gold-400 font-medium text-sm tracking-wider mb-3">SERVICES</p>
              <h2 className="section-heading">Crafted for<br />Excellence</h2>
            </div>
            <Link to="/services" className="group flex items-center gap-2 text-sm font-medium text-primary-500 hover:text-primary-900 transition-colors shrink-0">
              View all services
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </AnimatedSection>

        <AnimatedStagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featured.map(service => (
            <FadeInItem key={service.id}>
              <Link to="/booking" className="group block">
                <div className="relative rounded-2xl overflow-hidden bg-white border border-primary-100/60 transition-all duration-500 hover:shadow-xl hover:shadow-primary-900/5 hover:-translate-y-1">
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={service.image}
                      alt={service.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-primary-950/60 via-transparent to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                      <span className="text-white font-semibold text-lg">{service.name}</span>
                      <span className="text-white/80 text-sm font-medium bg-white/10 backdrop-blur-sm px-2.5 py-1 rounded-lg">{service.duration} min</span>
                    </div>
                  </div>
                  <div className="p-5">
                    <p className="text-sm text-primary-500 leading-relaxed mb-4">{service.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xl font-bold text-primary-900">₹{service.price}</span>
                      <span className="flex items-center gap-1 text-sm font-medium text-gold-600 group-hover:gap-2 transition-all">
                        Book <ChevronRight className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            </FadeInItem>
          ))}
        </AnimatedStagger>
      </div>
    </section>
  );
}

function WhyChooseUs() {
  const reasons = [
    { icon: Award, title: 'Expert Barbers', desc: 'Certified professionals with years of experience in modern and classic techniques.' },
    { icon: Shield, title: 'Premium Products', desc: 'We use only the finest grooming products for the best results and hair health.' },
    { icon: Clock, title: 'Easy Booking', desc: 'Seamless online booking. Pick your barber, time, and service in seconds.' },
    { icon: Star, title: 'Satisfaction Guaranteed', desc: "Your satisfaction is our priority. If you're not happy, we make it right." },
  ];

  return (
    <section className="py-24 md:py-32 bg-primary-900 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-gold-400/5 rounded-full blur-3xl" />
      <div className="relative container-app">
        <AnimatedSection>
          <div className="text-center mb-16">
            <p className="text-gold-400 font-medium text-sm tracking-wider mb-3">WHY ELITE BARBER</p>
            <h2 className="section-heading text-white">The Difference is<br />in the Details</h2>
          </div>
        </AnimatedSection>

        <AnimatedStagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {reasons.map((r, i) => (
            <FadeInItem key={i}>
              <div className="group p-7 rounded-2xl bg-white/[0.03] border border-white/[0.06] hover:border-gold-400/20 hover:bg-white/[0.05] transition-all duration-500">
                <div className="w-12 h-12 rounded-xl bg-gold-400/10 flex items-center justify-center mb-5 group-hover:bg-gold-400/20 transition-colors duration-300">
                  <r.icon className="w-6 h-6 text-gold-400" />
                </div>
                <h3 className="font-semibold text-white text-lg mb-2">{r.title}</h3>
                <p className="text-sm text-white/40 leading-relaxed">{r.desc}</p>
              </div>
            </FadeInItem>
          ))}
        </AnimatedStagger>
      </div>
    </section>
  );
}

function BarbersSection() {
  return (
    <section className="py-24 md:py-32">
      <div className="container-app">
        <AnimatedSection>
          <div className="text-center mb-16">
            <p className="text-gold-400 font-medium text-sm tracking-wider mb-3">OUR TEAM</p>
            <h2 className="section-heading">Meet the Masters</h2>
            <p className="section-subheading mx-auto mt-4">Skilled artisans dedicated to their craft.</p>
          </div>
        </AnimatedSection>

        <AnimatedStagger className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {BARBERS.map(barber => (
            <FadeInItem key={barber.id}>
              <div className="group">
                <div className="relative rounded-2xl overflow-hidden mb-5 aspect-[3/4]">
                  <img
                    src={barber.image}
                    alt={barber.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary-950/80 via-primary-950/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <h3 className="text-white font-semibold text-xl">{barber.name}</h3>
                    <p className="text-gold-400 text-sm font-medium">{barber.title}</p>
                  </div>
                </div>
                <div className="px-1">
                  <p className="text-sm text-primary-500 leading-relaxed mb-3">{barber.bio}</p>
                  <div className="flex items-center gap-4 mb-3">
                    <div className="flex items-center gap-1.5 text-sm">
                      <Star className="w-4 h-4 text-gold-400 fill-gold-400" />
                      <span className="font-semibold">{barber.rating}</span>
                      <span className="text-primary-400">rating</span>
                    </div>
                    <span className="text-primary-300">|</span>
                    <span className="text-sm text-primary-400">{barber.experience} years</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {barber.specialties.map(s => (
                      <span key={s} className="px-3 py-1 bg-primary-50 rounded-full text-xs font-medium text-primary-600">{s}</span>
                    ))}
                  </div>
                </div>
              </div>
            </FadeInItem>
          ))}
        </AnimatedStagger>
      </div>
    </section>
  );
}

function TestimonialsSection() {
  return (
    <section className="py-24 md:py-32 bg-surface-100/50">
      <div className="container-app">
        <AnimatedSection>
          <div className="text-center mb-16">
            <p className="text-gold-400 font-medium text-sm tracking-wider mb-3">TESTIMONIALS</p>
            <h2 className="section-heading">What Clients Say</h2>
          </div>
        </AnimatedSection>

        <AnimatedStagger className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <FadeInItem key={i}>
              <div className="p-8 rounded-2xl bg-white border border-primary-100/60 hover:shadow-lg hover:shadow-primary-900/5 transition-all duration-300">
                <div className="flex gap-0.5 mb-5">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} className="w-4 h-4 text-gold-400 fill-gold-400" />
                  ))}
                </div>
                <p className="text-primary-700 leading-relaxed mb-6 text-[15px]">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                    <span className="text-sm font-bold text-primary-500">{t.name[0]}</span>
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{t.name}</p>
                    <p className="text-xs text-primary-400">{t.role}</p>
                  </div>
                </div>
              </div>
            </FadeInItem>
          ))}
        </AnimatedStagger>
      </div>
    </section>
  );
}

function GallerySection() {
  return (
    <section className="py-24 md:py-32">
      <div className="container-app">
        <AnimatedSection>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div>
              <p className="text-gold-400 font-medium text-sm tracking-wider mb-3">GALLERY</p>
              <h2 className="section-heading">Our Work</h2>
            </div>
          </div>
        </AnimatedSection>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {GALLERY_IMAGES.map((img, i) => (
            <AnimatedSection key={i} delay={i * 0.05}>
              <div className={`relative rounded-2xl overflow-hidden group cursor-pointer ${
                i === 0 ? 'md:row-span-2 aspect-[3/4]' : 'aspect-square'
              }`}>
                <img
                  src={img}
                  alt={`Gallery ${i + 1}`}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-primary-950/0 group-hover:bg-primary-950/20 transition-colors duration-300" />
              </div>
            </AnimatedSection>
          ))}
        </div>
      </div>
    </section>
  );
}

function StatsSection() {
  return (
    <section className="py-20 bg-primary-900">
      <div className="container-app">
        <AnimatedStagger className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map((stat, i) => (
            <FadeInItem key={i}>
              <div className="text-center">
                <div className="text-4xl md:text-5xl font-bold text-gold-400 mb-2">{stat.value}</div>
                <div className="text-sm text-white/40">{stat.label}</div>
              </div>
            </FadeInItem>
          ))}
        </AnimatedStagger>
      </div>
    </section>
  );
}

function CTASection() {
  return (
    <section className="py-24 md:py-32">
      <div className="container-app">
        <AnimatedSection>
          <div className="relative rounded-3xl bg-primary-900 overflow-hidden px-8 py-16 md:px-16 md:py-20 text-center">
            <div className="absolute inset-0">
              <img
                src="https://images.pexels.com/photos/13138476/pexels-photo-13138476.jpeg?auto=compress&cs=tinysrgb&w=1920"
                alt="Premium barbershop interior"
                className="w-full h-full object-cover opacity-20"
              />
            </div>
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-gold-400/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-gold-400/10 rounded-full blur-3xl" />
            <div className="relative">
              <h2 className="font-display text-3xl md:text-5xl font-bold text-white mb-5 leading-tight">
                Ready for a <span className="text-gold-400">Premium</span><br />Experience?
              </h2>
              <p className="text-white/50 text-lg max-w-lg mx-auto mb-10">
                Book your appointment today and discover the Elite Barber difference.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/booking" className="group inline-flex items-center justify-center gap-2 px-8 py-4 bg-gold-400 text-primary-900 rounded-xl font-semibold transition-all duration-300 hover:bg-gold-300 hover:shadow-lg hover:shadow-gold-400/20">
                  Book Appointment <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </Link>
                <Link to="/location" className="inline-flex items-center justify-center gap-2 px-8 py-4 border border-white/15 text-white rounded-xl font-medium transition-all duration-300 hover:bg-white/5 hover:border-white/30">
                  <MapPin className="w-4 h-4" /> Visit Us
                </Link>
              </div>
            </div>
          </div>
        </AnimatedSection>
      </div>
    </section>
  );
}
