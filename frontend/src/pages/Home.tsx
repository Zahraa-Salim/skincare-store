import React, { useEffect, useState, useRef, Children } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView, useAnimation } from 'framer-motion';
import {
  ArrowRightIcon,
  DropletIcon,
  FlowerIcon,
  ScaleIcon,
  LeafIcon } from
'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { ProductSkeleton } from '../components/ProductSkeleton';
import { IngredientPhilosophy } from '../components/IngredientPhilosophy';
import { MetaTags } from '../components/MetaTags';
import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../contexts/WishlistContext';
import api from '../api/client';

// Animation Variants
const sectionVariants = {
  hidden: {
    opacity: 0,
    y: 24,
    filter: 'blur(4px)'
  },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: {
      duration: 0.9,
      ease: [0.16, 1, 0.3, 1],
      staggerChildren: 0.1
    }
  }
};
const itemVariants = {
  hidden: {
    opacity: 0,
    y: 16,
    filter: 'blur(3px)'
  },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: {
      duration: 0.7,
      ease: [0.16, 1, 0.3, 1]
    }
  }
};
function AnimatedSection({
  children,
  className = ''



}: {children: React.ReactNode;className?: string;}) {
  const ref = useRef(null);
  const isInView = useInView(ref, {
    once: true,
    margin: '-100px'
  });
  const controls = useAnimation();
  useEffect(() => {
    if (isInView) {
      controls.start('visible');
    }
  }, [isInView, controls]);
  return (
    <motion.section
      ref={ref}
      initial="hidden"
      animate={controls}
      variants={sectionVariants}
      className={className}>
      
      {children}
    </motion.section>);

}
function Counter({
  from = 0,
  to,
  duration = 1.5,
  suffix = ''





}: {from?: number;to: number;duration?: number;suffix?: string;}) {
  const [count, setCount] = useState(from);
  const ref = useRef(null);
  const isInView = useInView(ref, {
    once: true
  });
  useEffect(() => {
    if (isInView) {
      let startTimestamp: number;
      const step = (timestamp: number) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min(
          (timestamp - startTimestamp) / (duration * 1000),
          1
        );
        setCount(Math.floor(progress * (to - from) + from));
        if (progress < 1) {
          window.requestAnimationFrame(step);
        }
      };
      window.requestAnimationFrame(step);
    }
  }, [isInView, from, to, duration]);
  return (
    <span ref={ref}>
      {count.toLocaleString()}
      {suffix}
    </span>);

}
export function Home() {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    api.get('/api/products/', { params: { is_featured: 'true', page_size: 4 } })
      .then(({ data }) => {
        const results = data.results ?? data;
        setFeaturedProducts(results.map((p: any) => ({
          id: p.id,
          productId: p.id,
          slug: p.slug,
          name: p.name,
          price: parseFloat(p.price),
          image: p.primary_image ?? null,
          maxStock: p.stock ?? 0,
          category: p.category_name,
          skinType: p.skin_type,
          subtotal: 0,
          rating: 0,
          reviews: 0,
          description: p.description ?? '',
        })));
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let destroy: (() => void) | undefined;
    import('../three/hero').then((mod) => {
      destroy = mod.init(canvas);
    });
    return () => destroy?.();
  }, []);

  return (
    <div className="min-h-screen bg-brand-ivory">
      <MetaTags title="Naturals by Earth — Clean Botanical Skincare" />
      {/* HERO SECTION */}
      <section id="hero-section" className="relative min-h-screen flex flex-col overflow-hidden pt-[72px]" style={{ background: 'linear-gradient(135deg, #F7F5F0 0%, #EDF0E8 45%, #E4ECDF 100%)' }}>
        <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" style={{ width: '100%', height: '100%' }} />

        {/* Decorative blur circles */}
        <div className="absolute w-[500px] h-[500px] rounded-full right-[-80px] top-1/2 -translate-y-1/2 pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(168,197,160,0.20) 0%, transparent 70%)' }} />
        <div className="absolute w-[180px] h-[180px] rounded-full left-[5%] top-[15%] pointer-events-none" style={{ background: 'rgba(168,197,160,0.08)' }} />
        <div className="max-w-[1320px] mx-auto px-6 md:px-10 w-full grid grid-cols-1 md:grid-cols-12 gap-8 items-center flex-1">
          {/* Left Column */}
          <motion.div
            className="md:col-span-6 lg:col-span-7 z-10"
            initial="hidden"
            animate="visible"
            variants={sectionVariants}>
            
            <motion.div
              variants={itemVariants}
              className="flex items-center gap-3 mb-6">

              <div className="w-8 h-[1px] bg-brand-rose"></div>
              <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-rose">
                New Collection · Spring 2025
              </span>
            </motion.div>

            <motion.h1
              className="font-serif text-[clamp(48px,6vw,88px)] leading-[1.05] tracking-[-0.02em] text-brand-brown mb-6"
              initial="hidden"
              animate="visible"
              variants={{
                visible: {
                  transition: {
                    staggerChildren: 0.18,
                    delayChildren: 0.1,
                  }
                }
              }}>

              {['Transform your', 'skin with every', 'ritual.'].map((line, i) => (
                <motion.div
                  key={i}
                  variants={{
                    hidden: { opacity: 0, y: 40 },
                    visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } }
                  }}
                  className={i === 2 ? 'italic text-brand-rose inline-block' : ''}>
                  {line}
                </motion.div>
              ))}
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="text-base md:text-lg text-brand-taupe max-w-[480px] mb-10 leading-relaxed font-light">

              Crafted with rare botanical extracts and backed by modern skin science. Each formula is designed to transform your daily skincare into a moment of mindful ritual.
            </motion.p>

            <motion.div
              variants={itemVariants}
              className="flex flex-wrap items-center gap-4 mb-12">

              <Link to="/shop" className="px-8 py-3.5 bg-brand-rose text-white hover:bg-brand-brown transition-colors duration-300 rounded-sm text-sm font-medium tracking-wide">
                Shop Now
              </Link>
              <Link to="/ingredients" className="group flex items-center gap-2.5 text-brand-brown font-medium text-sm hover:text-brand-rose transition-colors duration-300">
                Explore Ingredients
                <ArrowRightIcon className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="flex items-center gap-4 text-xs font-medium text-brand-taupe/60 uppercase tracking-wider">

              <span>Dermatologist Tested</span>
              <span className="w-1 h-1 rounded-full bg-brand-taupe/30"></span>
              <span>Vegan & Cruelty-Free</span>
              <span className="w-1 h-1 rounded-full bg-brand-taupe/30"></span>
              <span>No Parabens</span>
            </motion.div>

            <motion.div variants={itemVariants} className="flex flex-wrap gap-2 mt-4">
              {['Hyaluronic Acid', 'Niacinamide', 'Retinol', 'Vitamin C'].map((pill) => (
                <span key={pill} className="px-3 py-1 text-[10px] font-medium tracking-[0.12em] uppercase border border-brand-sage/40 text-brand-sage rounded-full bg-brand-sage/5">
                  {pill}
                </span>
              ))}
            </motion.div>
          </motion.div>

          {/* Right Column */}
          <motion.div
            className="hidden md:block md:col-span-6 lg:col-span-5 relative h-full min-h-[500px]"
            initial={{
              opacity: 0,
              scale: 0.95
            }}
            animate={{
              opacity: 1,
              scale: 1
            }}
            transition={{
              duration: 1,
              delay: 0.2,
              ease: [0.22, 1, 0.36, 1]
            }}>

            <div className="relative w-full h-full flex items-center justify-center">
              <div
                className="relative w-[85%] aspect-[3/4] overflow-hidden shadow-2xl bg-brand-blush"
                style={{
                  clipPath: 'polygon(40% 0%, 100% 0%, 100% 60%, 60% 100%, 0% 100%, 0% 40%)',
                }}>
                <img
                  src="https://images.pexels.com/photos/3762875/pexels-photo-3762875.jpeg?w=800"
                  alt="Botanical Face Oil"
                  loading="eager"
                  fetchPriority="high"
                  onError={(e) => { (e.target as HTMLImageElement).style.opacity = '0'; }}
                  className="w-full h-full object-cover" />
                {/* Floating info card */}
                <motion.div
                  className="absolute bottom-12 left-6 bg-white/95 backdrop-blur-sm rounded-lg px-5 py-4 shadow-lg border border-white/70"
                  initial={{ y: 10 }}
                  animate={{ y: [10, -4, 10] }}
                  transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}>
                  <div className="text-[9px] font-semibold tracking-[0.2em] uppercase text-brand-rose/80 mb-1.5">
                    Best Seller
                  </div>
                  <h3 className="font-serif text-base text-brand-brown leading-tight">
                    Pure Face Oil
                  </h3>
                  <p className="text-xs text-brand-taupe/70 mt-1.5">Luminous. Hydrating.</p>
                </motion.div>
                {/* NEW badge */}
                <motion.div className="absolute top-8 right-8 bg-brand-rose text-white rounded-full px-3 py-1.5 text-xs font-semibold tracking-widest flex items-center gap-2.5 shadow-md">
                  <motion.div
                    className="w-1.5 h-1.5 rounded-full bg-white"
                    animate={{ scale: [1, 1.3, 1] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                  />
                  NEW
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* STATS SECTION */}
      <section className="relative py-16 md:py-20 bg-brand-ivory border-t border-brand-sage/20">
        <div className="max-w-[1320px] mx-auto px-6 md:px-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
            {[
              { value: '15K+', label: 'Happy Customers' },
              { value: '98%', label: 'Recommend Us' },
              { value: '42', label: 'Active Formulas' },
              { value: '4.9★', label: 'Average Rating' }
            ].map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                viewport={{ once: true }}
                className="text-center">
                <div className="font-serif text-4xl md:text-5xl text-brand-brown mb-2">
                  {stat.value}
                </div>
                <div className="text-xs md:text-sm uppercase tracking-[0.15em] text-brand-taupe/70 font-medium">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SKIN TYPE FINDER */}
      <AnimatedSection className="py-24 md:py-32 bg-white grain-overlay">
        <div className="max-w-[1320px] mx-auto px-6 md:px-10 relative z-10">
          <motion.div variants={itemVariants} className="text-center mb-16">
            <div className="section-label mb-4">
              Personalized For You
            </div>
            <h2 className="font-serif text-4xl md:text-5xl text-brand-brown">
              What does your skin need today?
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
            {
              name: 'Oily',
              icon: DropletIcon,
              borderColor: 'border-l-4 border-brand-rose',
              desc: 'Balance sebum and refine pores'
            },
            {
              name: 'Dry',
              icon: FlowerIcon,
              borderColor: 'border-l-4 border-brand-gold',
              desc: 'Deep hydration and nourishment'
            },
            {
              name: 'Combination',
              icon: ScaleIcon,
              borderColor: 'border-l-4 border-brand-taupe',
              desc: 'Harmonize and stabilize'
            },
            {
              name: 'Sensitive',
              icon: LeafIcon,
              borderColor: 'border-l-4 border-brand-sage',
              desc: 'Soothe and protect barrier'
            }].
            map((type, i) =>
            <motion.div
              key={type.name}
              variants={itemVariants}
              className={`group bg-brand-ivory rounded-2xl p-8 ${type.borderColor} hover:bg-brand-blush transition-all duration-300 ease-out cursor-pointer flex flex-col h-full`}>

                <div
                className="w-16 h-16 rounded-full flex items-center justify-center mb-6 transition-transform duration-400 group-hover:rotate-12 bg-brand-blush/30">

                  <type.icon className="w-8 h-8 text-brand-brown stroke-[1.5]" />
                </div>
                <h3 className="font-serif text-2xl text-brand-brown mb-3">
                  {type.name}
                </h3>
                <p className="text-brand-taupe text-sm mb-8 flex-1">
                  {type.desc}
                </p>
                <div className="flex items-center gap-2 text-sm font-medium text-brand-rose group-hover:translate-x-2 transition-transform duration-300">
                  Shop {type.name}{' '}
                  <ArrowRightIcon className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </AnimatedSection>

      {/* FEATURED PRODUCTS */}
      <AnimatedSection className="py-24 md:py-32 bg-brand-ivory">
        <div className="max-w-[1320px] mx-auto px-6 md:px-10">
          <motion.div
            variants={itemVariants}
            className="mb-12">

            <div className="section-label mb-6">
              This Week's Selection
            </div>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
              <div>
                <h2 className="font-serif text-4xl md:text-5xl text-brand-brown leading-tight">
                  Formulated<br />for <em className="italic text-brand-rose">you</em>
                </h2>
              </div>
              <button className="text-brand-brown font-medium text-sm hover:text-brand-rose transition-colors flex items-center gap-2 whitespace-nowrap">
                View All <ArrowRightIcon className="w-4 h-4" />
              </button>
            </div>
            <hr className="border-brand-beige/40" />
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="flex overflow-x-auto gap-6 pb-4 -mx-6 px-6 hide-scrollbar">

            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex-shrink-0 w-[350px]">
                  <ProductSkeleton />
                </div>
              ))
            ) : (
              featuredProducts.map((product) =>
              <div key={product.id} className="flex-shrink-0 w-[350px]">
                <ProductCard
                  product={product as any}
                  onAddToCart={addToCart as any}
                  onToggleWishlist={toggleWishlist as any}
                  isInWishlist={isInWishlist(product.slug)} />
              </div>
              )
            )}
          </motion.div>
        </div>
      </AnimatedSection>

      {/* INGREDIENTS PHILOSOPHY */}
      <AnimatedSection className="py-24 md:py-32 bg-brand-ivory overflow-hidden">
        <div className="max-w-[1320px] mx-auto px-6 md:px-10">
          <IngredientPhilosophy />
        </div>
      </AnimatedSection>

      {/* TESTIMONIALS */}
      <AnimatedSection className="py-24 md:py-32 bg-brand-espresso text-brand-ivory">
        <div className="max-w-[1320px] mx-auto px-6 md:px-10">
          <motion.div variants={itemVariants} className="text-center mb-16">
            <div className="text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-rose mb-4">
              What Our Customers Say
            </div>
            <h2 className="font-serif text-4xl md:text-5xl">
              Real skin. Real results.
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
            {
              name: 'Sarah M.',
              type: 'Dry Skin',
              text: "The Luminous Serum completely transformed my winter skin. It's the only thing that keeps me hydrated all day without feeling heavy."
            },
            {
              name: 'Elena R.',
              type: 'Sensitive Skin',
              text: 'Finally, a brand that understands sensitive skin. The Barrier Cream is my holy grail. No redness, just calm, glowing skin.'
            },
            {
              name: 'Jessica T.',
              type: 'Combination Skin',
              text: "I've simplified my routine to just three Lumière products and my skin has never looked better. The textures are incredibly luxurious."
            }].
            map((review, i) =>
            <motion.div
              key={i}
              variants={itemVariants}
              className="glass-card border border-brand-gold/20 rounded-2xl p-8 relative">
              
                <div className="text-brand-gold/30 font-serif text-6xl absolute top-4 left-6 leading-none">
                  "
                </div>
                <div className="flex gap-1 text-brand-gold mb-6 relative z-10">
                  ★★★★★
                </div>
                <p className="font-serif italic text-lg leading-relaxed mb-8 relative z-10">
                  {review.text}
                </p>
                <div className="flex items-center justify-between mt-auto">
                  <span className="font-medium">{review.name}</span>
                  <span className="text-[10px] uppercase tracking-wider bg-brand-ivory/10 px-2 py-1 rounded text-brand-beige">
                    {review.type}
                  </span>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </AnimatedSection>

      {/* STATS COUNTER */}
      <AnimatedSection className="py-20 bg-brand-espresso grain-overlay grain-texture">
        <div className="max-w-[1000px] mx-auto px-6 md:px-10 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-0 divide-x-0 md:divide-x divide-brand-ivory/10">
            {[
            {
              num: 12000,
              suffix: '+',
              label: 'Happy Customers'
            },
            {
              num: 98,
              suffix: '%',
              label: 'Clean Ingredients'
            },
            {
              num: 4.9,
              suffix: ' ★',
              label: 'Average Rating',
              isFloat: true
            },
            {
              num: 48,
              suffix: 'h',
              label: 'Delivery Time'
            }].
            map((stat, i) =>
            <motion.div
              key={i}
              variants={itemVariants}
              className="text-center px-4">

                <div className="font-serif text-4xl md:text-5xl text-brand-ivory mb-2">
                  {stat.isFloat ?
                <span>4.9{stat.suffix}</span>
                :
                <Counter to={stat.num} suffix={stat.suffix} />
                }
                </div>
                <div className="text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-sage">
                  {stat.label}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </AnimatedSection>

      {/* INSTAGRAM GALLERY */}
      <section className="py-24 bg-brand-ivory">
        <div className="text-center mb-12">
          <h2 className="font-serif italic text-3xl text-brand-taupe">
            Follow the ritual <span className="text-brand-gold mx-2">✦</span> @lumiereskin
          </h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-[2px]">
          {[
          'https://images.pexels.com/photos/4041392/pexels-photo-4041392.jpeg?auto=compress&w=400',
          'https://images.pexels.com/photos/3762879/pexels-photo-3762879.jpeg?auto=compress&w=400',
          'https://images.pexels.com/photos/6621462/pexels-photo-6621462.jpeg?auto=compress&w=400',
          'https://images.pexels.com/photos/4041389/pexels-photo-4041389.jpeg?auto=compress&w=400',
          'https://images.pexels.com/photos/3373739/pexels-photo-3373739.jpeg?auto=compress&w=400',
          'https://images.pexels.com/photos/5069432/pexels-photo-5069432.jpeg?auto=compress&w=400'].
          map((img, i) =>
          <div
            key={i}
            className="group relative aspect-square overflow-hidden bg-brand-blush cursor-pointer">

              <img
              src={img}
              alt="Instagram post"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              onError={(e) => { (e.target as HTMLImageElement).style.opacity = '0'; }} />
            
              <div className="absolute inset-0 bg-brand-rose/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[2px]">
                <span className="text-brand-ivory font-medium tracking-wide">
                  @lumiereskin
                </span>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>);

}