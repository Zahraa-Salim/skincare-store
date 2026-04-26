import React, { useEffect, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { LeafIcon, ShieldCheckIcon, FlowerIcon } from 'lucide-react';
import { IngredientPhilosophy } from '../components/IngredientPhilosophy';
import { MetaTags } from '../components/MetaTags';

const values = [
  {
    icon: LeafIcon,
    title: 'Clean Formulas',
    description: 'Every product is free from parabens, sulfates, and synthetic fragrances. We use only what your skin truly needs.',
  },
  {
    icon: FlowerIcon,
    title: 'Sustainably Sourced',
    description: 'Our botanicals are ethically harvested from regenerative farms. Beauty that respects the earth it grows from.',
  },
  {
    icon: ShieldCheckIcon,
    title: 'Dermatologist Tested',
    description: 'Formulated in collaboration with dermatologists and tested on all skin types, including sensitive and reactive skin.',
  },
];

function ValueCard({ icon: Icon, title, description, delay }: any) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className="bg-white border border-brand-beige rounded-2xl p-8">
      <div className="w-12 h-12 bg-brand-peach rounded-full flex items-center justify-center mb-5">
        <Icon className="w-5 h-5 text-brand-rose stroke-[1.5]" />
      </div>
      <h3 className="font-serif text-xl text-brand-brown mb-3">{title}</h3>
      <p className="text-brand-taupe text-sm leading-relaxed">{description}</p>
    </motion.div>
  );
}

export function About() {
  useEffect(() => {
    window.scrollTo(0, 0);
    let destroy: (() => void) | undefined;
    import('../three/floatingOrbs').then((mod) => {
      destroy = mod.init();
    });
    return () => destroy?.();
  }, []);

  const storyRef = useRef(null);
  const storyInView = useInView(storyRef, { once: true, margin: '-100px' });

  return (
    <div className="min-h-screen bg-brand-ivory">
      <MetaTags title="Our Story" description="Learn about the people, values, and botanicals behind Naturals by Earth." />
      {/* Hero */}
      <section className="relative h-[70vh] min-h-[500px] flex items-end pb-16 overflow-hidden bg-brand-espresso">
        <motion.div
          className="absolute inset-0 bg-[url('https://images.pexels.com/photos/4041391/pexels-photo-4041391.jpeg?auto=compress&w=1400')] bg-cover bg-center"
          initial={{ clipPath: 'inset(100% 0 0 0)' }}
          animate={{ clipPath: 'inset(0% 0 0 0)' }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}>
          <div className="absolute inset-0 bg-brand-espresso/50" />
        </motion.div>
        <div className="relative z-10 max-w-[1320px] mx-auto px-6 md:px-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-[1px] bg-brand-rose" />
              <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-rose">Our Story</span>
            </div>
            <h1 className="font-serif text-5xl md:text-7xl text-brand-ivory leading-tight">
              Beauty rooted<br />in nature.
            </h1>
          </motion.div>
        </div>
      </section>

      {/* Brand Story */}
      <section ref={storyRef} className="py-24">
        <div className="max-w-[1320px] mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={storyInView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="relative aspect-[4/5] rounded-2xl overflow-hidden shadow-xl">
              <img
                src="https://images.pexels.com/photos/3762875/pexels-photo-3762875.jpeg?auto=compress&w=800"
                alt="Botanical skincare"
                className="w-full h-full object-cover"
                onError={(e) => { (e.target as HTMLImageElement).style.opacity = '0'; }} />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-espresso/30 to-transparent" />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={storyInView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-[1px] bg-brand-rose" />
                <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-rose">Est. 2019</span>
              </div>
              <h2 className="font-serif text-4xl md:text-5xl text-brand-brown mb-6 leading-tight">
                Skincare as a daily ritual
              </h2>
              <div className="space-y-4 text-brand-taupe leading-relaxed">
                <p>
                  Lumière Skin was born from a simple belief — that effective skincare shouldn't require a chemistry degree or a compromised conscience. We set out to create formulas that honor your skin and the planet in equal measure.
                </p>
                <p>
                  Every ingredient is chosen with purpose. Every product is tested for real results. From our first serum crafted in a small Paris lab to a full ritual collection trusted by thousands, our commitment has never wavered.
                </p>
                <p>
                  We believe your skincare routine should feel like a moment of grace in a busy day — a ritual that restores both your skin and your sense of self.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Founder Quote */}
      <section className="bg-brand-espresso py-24 relative overflow-hidden grain-texture">
        <motion.div
          className="max-w-3xl mx-auto px-6 md:px-10 text-center relative z-10"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}>
          <div className="text-brand-rose text-5xl font-serif mb-6 leading-none">"</div>
          <blockquote className="font-serif text-2xl md:text-3xl text-brand-ivory leading-relaxed italic mb-8">
            Skin is living. It breathes, adapts, and tells your story. Our job is simply to help it tell that story beautifully.
          </blockquote>
          <div className="text-brand-peach text-sm tracking-widest uppercase">
            Sophie Leclair — Founder & Chief Formulator
          </div>
        </motion.div>
        {/* Decorative background quotation mark */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/4 font-serif text-[200px] leading-none text-brand-rose/10 select-none pointer-events-none">
          "
        </div>
      </section>

      {/* Values */}
      <section className="py-24">
        <div className="max-w-[1320px] mx-auto px-6 md:px-10">
          <div className="text-center mb-14">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="w-8 h-[1px] bg-brand-rose" />
              <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-rose">What we stand for</span>
              <div className="w-8 h-[1px] bg-brand-rose" />
            </div>
            <h2 className="font-serif text-4xl md:text-5xl text-brand-brown">Our principles</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {values.map((v, i) => (
              <ValueCard key={v.title} {...v} delay={i * 0.12} />
            ))}
          </div>
        </div>
      </section>

      {/* Ingredient Philosophy */}
      <section className="bg-brand-blush/40 py-24 overflow-hidden">
        <div className="max-w-[1320px] mx-auto px-6 md:px-10">
          <IngredientPhilosophy />
        </div>
      </section>
    </div>
  );
}
