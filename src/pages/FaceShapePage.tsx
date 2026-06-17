import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, Sparkles, ArrowRight, RotateCcw, Upload } from 'lucide-react';
import { AnimatedSection } from '../components/ui/AnimatedSection';
import { HAIRSTYLE_RECOMMENDATIONS } from '../lib/data';
import type { FaceShape } from '../types';

const FACE_SHAPES: { value: FaceShape; label: string; desc: string; emoji: string }[] = [
  { value: 'oval', label: 'Oval', desc: 'Balanced proportions', emoji: '\u2B2C' },
  { value: 'round', label: 'Round', desc: 'Equal length and width', emoji: '\u25CF' },
  { value: 'square', label: 'Square', desc: 'Strong jawline', emoji: '\u25A0' },
  { value: 'heart', label: 'Heart', desc: 'Wider forehead, narrow chin', emoji: '\u2665' },
  { value: 'oblong', label: 'Oblong', desc: 'Longer face shape', emoji: '\u2B2B' },
  { value: 'diamond', label: 'Diamond', desc: 'Wider cheekbones', emoji: '\u25C6' },
];

export function FaceShapePage() {
  const [selectedShape, setSelectedShape] = useState<FaceShape | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  const recommendations = selectedShape
    ? HAIRSTYLE_RECOMMENDATIONS.filter(r => r.faceShapes.includes(selectedShape))
    : [];

  function handleUpload() {
    setAnalyzing(true);
    setTimeout(() => {
      setSelectedShape('oval');
      setAnalyzing(false);
    }, 2500);
  }

  return (
    <div className="pt-28 pb-24">
      <div className="container-app">
        <AnimatedSection>
          <div className="text-center mb-14">
            <p className="text-gold-400 font-medium text-sm tracking-wider mb-3">STYLE GUIDE</p>
            <h1 className="section-heading mb-4">Find Your Perfect Style</h1>
            <p className="section-subheading mx-auto">Personalized hairstyle recommendations based on your face shape.</p>
          </div>
        </AnimatedSection>

        <div className="max-w-4xl mx-auto">
          {!selectedShape ? (
            <AnimatedSection delay={0.1}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Upload Card */}
                <div className="relative rounded-2xl overflow-hidden bg-primary-900 p-8 text-center">
                  <div className="absolute inset-0">
                    <img src="https://images.pexels.com/photos/7447126/pexels-photo-7447126.jpeg?auto=compress&cs=tinysrgb&w=600" alt="" className="w-full h-full object-cover opacity-20" />
                  </div>
                  <div className="relative">
                    <div className="w-16 h-16 rounded-2xl bg-gold-400/10 border border-gold-400/20 flex items-center justify-center mx-auto mb-5">
                      <Camera className="w-7 h-7 text-gold-400" />
                    </div>
                    <h3 className="font-semibold text-xl text-white mb-2">Upload Photo</h3>
                    <p className="text-sm text-white/40 mb-6">AI detects your face shape automatically</p>
                    <button onClick={handleUpload} disabled={analyzing} className="group inline-flex items-center justify-center gap-2 px-8 py-4 bg-gold-400 text-primary-900 rounded-xl font-semibold transition-all duration-300 hover:bg-gold-300 disabled:opacity-60 w-full">
                      {analyzing ? (
                        <span className="flex items-center gap-2">
                          <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                          Analyzing...
                        </span>
                      ) : (
                        <>Upload Photo <Upload className="w-4 h-4" /></>
                      )}
                    </button>
                  </div>
                </div>

                {/* Manual Select */}
                <div className="rounded-2xl bg-white border border-primary-100/60 p-8">
                  <div className="w-16 h-16 rounded-2xl bg-primary-50 flex items-center justify-center mx-auto mb-5">
                    <Sparkles className="w-7 h-7 text-primary-400" />
                  </div>
                  <h3 className="font-semibold text-xl text-center mb-2">Select Manually</h3>
                  <p className="text-sm text-primary-500 text-center mb-6">Choose your face shape below</p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {FACE_SHAPES.map(shape => (
                      <button
                        key={shape.value}
                        onClick={() => setSelectedShape(shape.value)}
                        className="p-3 rounded-xl border border-primary-200 text-left hover:border-gold-400 hover:bg-gold-50/50 transition-all duration-200 group"
                      >
                        <span className="font-semibold text-sm group-hover:text-gold-600 transition-colors">{shape.label}</span>
                        <span className="block text-[11px] text-primary-400 mt-0.5">{shape.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </AnimatedSection>
          ) : (
            <div>
              <AnimatedSection>
                <div className="flex items-center justify-between mb-10">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gold-400/10 border border-gold-400/20 flex items-center justify-center">
                      <Sparkles className="w-6 h-6 text-gold-400" />
                    </div>
                    <div>
                      <h2 className="font-semibold text-xl">Face Shape: {FACE_SHAPES.find(f => f.value === selectedShape)?.label}</h2>
                      <p className="text-sm text-primary-500">{recommendations.length} recommended styles</p>
                    </div>
                  </div>
                  <button onClick={() => setSelectedShape(null)} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-primary-200 text-sm font-medium hover:border-primary-400 transition-colors">
                    <RotateCcw className="w-4 h-4" /> Reset
                  </button>
                </div>
              </AnimatedSection>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {recommendations.map((rec, i) => (
                  <AnimatedSection key={rec.name} delay={i * 0.05}>
                    <div className="group relative rounded-2xl overflow-hidden bg-white border border-primary-100/60 transition-all duration-500 hover:shadow-xl hover:shadow-primary-900/5 hover:-translate-y-1">
                      <div className="relative h-56 overflow-hidden">
                        <img src={rec.image} alt={rec.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                        <div className="absolute inset-0 bg-gradient-to-t from-primary-950/50 via-transparent to-transparent" />
                        <div className="absolute top-3 right-3 px-3 py-1.5 bg-gold-400 rounded-lg text-xs font-bold text-primary-900">
                          {rec.match}% Match
                        </div>
                      </div>
                      <div className="p-5">
                        <h3 className="font-semibold text-lg mb-2 group-hover:text-gold-600 transition-colors">{rec.name}</h3>
                        <p className="text-sm text-primary-500 leading-relaxed mb-4">{rec.description}</p>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 bg-primary-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gold-400 rounded-full transition-all duration-700"
                              style={{ width: `${rec.match}%` }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-gold-600">{rec.match}%</span>
                        </div>
                      </div>
                    </div>
                  </AnimatedSection>
                ))}
              </div>

              <AnimatedSection delay={0.3} className="mt-12 text-center">
                <Link to="/booking" className="group inline-flex items-center justify-center gap-2 px-8 py-4 bg-gold-400 text-primary-900 rounded-xl font-semibold transition-all duration-300 hover:bg-gold-300 hover:shadow-lg hover:shadow-gold-400/20">
                  Book This Style <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </AnimatedSection>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
