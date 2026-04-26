import React, { useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { SearchIcon, LeafIcon } from 'lucide-react';
import api from '../api/client';
import { MetaTags } from '../components/MetaTags';

const CATEGORY_COLORS: { [key: string]: string } = {
  'Humectant': 'bg-blue-100 text-blue-700',
  'Antioxidant': 'bg-orange-100 text-orange-700',
  'Exfoliant': 'bg-pink-100 text-pink-700',
  'Emollient': 'bg-green-100 text-green-700',
  'Active': 'bg-red-100 text-red-700',
  'Botanical': 'bg-emerald-100 text-emerald-700',
  'Barrier': 'bg-purple-100 text-purple-700',
};

export function Ingredients() {
  const [ingredients, setIngredients] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');

  useEffect(() => {
    window.scrollTo(0, 0);
    // Check for hash anchor
    const hash = window.location.hash.slice(1);
    if (hash) {
      setTimeout(() => {
        const el = document.getElementById(hash);
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
    }
  }, []);

  useEffect(() => {
    api.get('/api/products/ingredients/')
      .then((response: any) => setIngredients(response.data.results ?? response.data))
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  const CATEGORIES = useMemo(() => {
    return ['All', ...Array.from(new Set(ingredients.map(i => i.category))).sort()];
  }, [ingredients]);

  const filtered = useMemo(() => {
    return ingredients.filter((ing) => {
      const matchesSearch = ing.name.toLowerCase().includes(search.toLowerCase()) ||
        ing.what_it_does.toLowerCase().includes(search.toLowerCase());
      const matchesCat = activeCategory === 'All' || ing.category === activeCategory;
      return matchesSearch && matchesCat;
    }).sort((a, b) => a.name.localeCompare(b.name));
  }, [ingredients, search, activeCategory]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-brand-ivory pt-24 pb-20">
        <MetaTags title="Ingredient Library" description="Explore every ingredient in our formulas — what it does, who it's for, and how to use it." />
        <div className="max-w-[900px] mx-auto px-6 md:px-10">
          <div className="space-y-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="animate-pulse bg-brand-blush h-32 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-ivory pt-24 pb-20">
      <MetaTags title="Ingredient Library" description="Explore every ingredient in our formulas — what it does, who it's for, and how to use it." />
      {/* Header */}
      <div className="max-w-[900px] mx-auto px-6 md:px-10 mb-12">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-[1px] bg-brand-rose" />
          <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-rose">
            Our Formulas
          </span>
        </div>
        <h1 className="font-serif text-4xl md:text-5xl text-brand-brown mb-4">
          The Ingredient Library
        </h1>
        <p className="text-brand-taupe text-lg max-w-xl">
          Every ingredient in our formulas has a purpose. Explore what each one does, who it's best for, and how to use it wisely.
        </p>
      </div>

      {/* Search + Filter */}
      <div className="max-w-[900px] mx-auto px-6 md:px-10 mb-10">
        <div className="relative mb-6">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-taupe" />
          <input
            type="text"
            placeholder="Search ingredients..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-12 pl-11 pr-4 bg-white border border-brand-beige rounded-lg focus:border-brand-rose focus:ring-1 focus:ring-brand-rose/20 outline-none text-brand-brown placeholder:text-brand-taupe/50 transition-all"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-[12px] font-medium tracking-wide transition-all ${
                activeCategory === cat
                  ? 'bg-brand-rose text-white'
                  : 'bg-white border border-brand-beige text-brand-taupe hover:border-brand-rose'
              }`}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      <div className="max-w-[900px] mx-auto px-6 md:px-10 mb-6">
        <p className="text-sm text-brand-taupe">
          {filtered.length} ingredient{filtered.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Ingredient cards */}
      <div className="max-w-[900px] mx-auto px-6 md:px-10 space-y-4">
        {filtered.map((ing, i) => (
          <motion.div
            key={ing.name}
            id={ing.name.toLowerCase().replace(/\s+/g, '-')}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: Math.min(i * 0.04, 0.4) }}
            className="bg-white border border-brand-beige rounded-xl p-6 hover:border-brand-rose/40 transition-colors">
            <div className="flex items-start justify-between gap-4 mb-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-brand-blush rounded-full flex items-center justify-center flex-shrink-0">
                  <LeafIcon className="w-4 h-4 text-brand-rose" />
                </div>
                <h3 className="font-serif text-xl text-brand-brown">{ing.name}</h3>
              </div>
              <span className={`text-[10px] font-bold tracking-[0.15em] uppercase px-3 py-1 rounded-full flex-shrink-0 ${CATEGORY_COLORS[ing.category]}`}>
                {ing.category}
              </span>
            </div>

            <p className="text-brand-taupe text-sm leading-relaxed mb-4 ml-11">
              {ing.what_it_does}
            </p>

            <div className="ml-11 flex flex-wrap gap-4 text-sm">
              <div>
                <span className="text-[10px] font-semibold tracking-wider uppercase text-brand-taupe block mb-1">Best for</span>
                <div className="flex flex-wrap gap-1.5">
                  {ing.best_for.map((type) => (
                    <span key={type} className="bg-brand-blush text-brand-brown px-2.5 py-0.5 rounded-full text-[11px] font-medium">
                      {type}
                    </span>
                  ))}
                </div>
              </div>
              {ing.avoid_with && (
                <div>
                  <span className="text-[10px] font-semibold tracking-wider uppercase text-brand-taupe block mb-1">Do not pair with</span>
                  <p className="text-brand-taupe text-[12px]">{ing.avoid_with}</p>
                </div>
              )}
            </div>
          </motion.div>
        ))}

        {filtered.length === 0 && (
          <div className="text-center py-20">
            <p className="text-brand-taupe text-lg mb-2">No ingredients found.</p>
            <button onClick={() => { setSearch(''); setActiveCategory('All'); }} className="text-brand-rose text-sm hover:underline">Clear filters</button>
          </div>
        )}
      </div>
    </div>
  );
}
