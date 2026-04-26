import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRightIcon } from 'lucide-react';
import api from '../api/client';

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

export function IngredientPhilosophy() {
  const [highlights, setHighlights] = useState<any[]>([]);

  useEffect(() => {
    api.get('/api/products/ingredients/?category=Active')
      .then((response: any) => {
        const items = response.data.results ?? response.data;
        setHighlights(items.slice(0, 4));
      })
      .catch(() => {});
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
      <motion.div
        className="lg:col-span-5 relative aspect-[4/5] rounded-2xl overflow-hidden"
        variants={{
          hidden: { clipPath: 'inset(100% 0 0 0)' },
          visible: {
            clipPath: 'inset(0 0 0 0)',
            transition: { duration: 1, ease: [0.22, 1, 0.36, 1] },
          },
        }}>
        <img
          src="https://images.pexels.com/photos/4041388/pexels-photo-4041388.jpeg?auto=compress&w=800"
          alt="Botanical Ingredients"
          className="w-full h-full object-cover"
          onError={(e) => { (e.target as HTMLImageElement).style.opacity = '0'; }} />
      </motion.div>

      <motion.div className="lg:col-span-7" variants={itemVariants}>
        <div className="text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-rose mb-4">
          Our Philosophy
        </div>
        <h2 className="font-serif text-4xl md:text-5xl text-brand-brown mb-6 leading-tight">
          Every ingredient has a{' '}
          <span className="italic text-brand-rose">reason</span> to be there.
        </h2>
        <div className="text-brand-taupe space-y-4 mb-10 text-lg">
          <p>
            We believe in the power of nature amplified by science. Our formulas
            are meticulously crafted without fillers, focusing only on active
            ingredients that deliver visible results.
          </p>
          <p>
            Sourced sustainably and tested rigorously, our botanicals work in
            harmony with your skin's natural ecosystem.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
          {highlights.map((ing, i) => (
            <motion.div
              key={ing.id}
              variants={{
                hidden: { opacity: 0, x: -20 },
                visible: {
                  opacity: 1,
                  x: 0,
                  transition: { delay: i * 0.1 },
                },
              }}
              className="flex items-center gap-3 bg-brand-blush/50 py-3 px-4 rounded-r-full border-l-2 border-brand-gold">
              <span className="font-medium text-brand-brown text-sm">{ing.name}</span>
              <span className="text-brand-rose text-xs">·</span>
              <span className="text-brand-taupe text-sm">{ing.category}</span>
            </motion.div>
          ))}
        </div>

        <button className="text-brand-brown font-medium text-sm hover:text-brand-rose transition-colors flex items-center gap-2 border-b border-brand-brown hover:border-brand-rose pb-1">
          View Ingredients Glossary <ArrowRightIcon className="w-4 h-4" />
        </button>
      </motion.div>
    </div>
  );
}
