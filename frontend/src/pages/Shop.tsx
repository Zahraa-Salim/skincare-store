import React, { useState, useEffect, useRef } from 'react';
import { MetaTags } from '../components/MetaTags';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ChevronRightIcon,
  FilterIcon,
  XIcon,
  CheckIcon,
  StarIcon,
  SlidersHorizontalIcon } from
'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { ProductSkeleton } from '../components/ProductSkeleton';
import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../contexts/WishlistContext';
import api from '../api/client';

interface ShopProduct {
  id: number;
  productId: number;
  slug: string;
  name: string;
  price: number;
  image: string | null;
  maxStock: number;
  category?: string;
  skinType?: string;
  subtotal: number;
  rating: number;
  reviews: number;
  description: string;
}

const CATEGORIES = [
'Serums',
'Moisturizers',
'Cleansers',
'Eye Care',
'SPF',
'Treatments'];

const SKIN_TYPES = ['Oily', 'Dry', 'Combination', 'Sensitive'];
const SORT_OPTIONS = [
'Featured',
'Newest',
'Price: Low to High',
'Price: High to Low',
'Best Rated'];

const ITEMS_PER_PAGE = 12;

export function Shop() {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [urlParams] = useSearchParams();

  // Pre-populate search from ?search= URL param (e.g. from Navbar search)
  useEffect(() => {
    const q = urlParams.get('search');
    if (q) {
      setSearchInput(q);
      setSearch(q);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let destroy: (() => void) | undefined;
    import('../three/floatingOrbs').then((mod) => {
      destroy = mod.init();
    });
    return () => destroy?.();
  }, []);

  // Filters State
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedSkinTypes, setSelectedSkinTypes] = useState<string[]>([]);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState(SORT_OPTIONS[0]);
  const [currentPage, setCurrentPage] = useState(1);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // API State
  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const searchTimer = useRef<ReturnType<typeof setTimeout>>();

  // Debounce search input
  useEffect(() => {
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => setSearch(searchInput), 300);
    return () => clearTimeout(searchTimer.current);
  }, [searchInput]);

  // Fetch products from API
  useEffect(() => {
    setIsLoading(true);
    const params: Record<string, any> = { page: currentPage };
    if (search) params.search = search;
    if (selectedCategories.length) params.category = selectedCategories.map((c) => c.toLowerCase()).join(',');
    if (selectedSkinTypes.length) params.skin_type = selectedSkinTypes.map((s) => s.toLowerCase()).join(',');
    if (inStockOnly) params.in_stock = 'true';

    const sortMap: Record<string, string> = {
      'Newest': '-created_at',
      'Price: Low to High': 'price',
      'Price: High to Low': '-price',
    };
    if (sortBy !== 'Featured' && sortMap[sortBy]) {
      params.ordering = sortMap[sortBy];
    }

    api.get('/api/products/', { params })
      .then(({ data }) => {
        const results = data.results ?? data;
        const mapped: ShopProduct[] = results.map((p: any) => ({
          id: p.id,
          productId: p.id,
          slug: p.slug,
          name: p.name,
          price: parseFloat(p.price),
          image: p.primary_image ?? null,
          maxStock: p.stock ?? p.max_stock ?? 0,
          category: p.category,
          skinType: p.skin_type,
          subtotal: 0,
          rating: parseFloat(p.average_rating ?? p.rating ?? 0),
          reviews: p.review_count ?? p.reviews ?? 0,
          description: p.short_description ?? p.description ?? '',
        }));
        setProducts(mapped);
        const count = data.count ?? mapped.length;
        setTotalCount(count);
        setTotalPages(Math.ceil(count / ITEMS_PER_PAGE));
      })
      .catch(() => setProducts([]))
      .finally(() => setIsLoading(false));
  }, [search, selectedCategories, selectedSkinTypes, inStockOnly, sortBy, currentPage]);

  // Handlers
  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
    prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
    setCurrentPage(1);
  };
  const toggleSkinType = (type: string) => {
    setSelectedSkinTypes((prev) =>
    prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
    setCurrentPage(1);
  };
  const clearFilters = () => {
    setSelectedCategories([]);
    setSelectedSkinTypes([]);
    setInStockOnly(false);
    setMinRating(0);
    setCurrentPage(1);
  };
  const activeFilterCount =
  selectedCategories.length +
  selectedSkinTypes.length + (
  inStockOnly ? 1 : 0) + (
  minRating > 0 ? 1 : 0);

  const FilterSidebar = () =>
  <div className="space-y-10">
      <div className="flex items-center justify-between">
        <h3 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-taupe">
          Filter By
        </h3>
        {activeFilterCount > 0 &&
      <button
        onClick={clearFilters}
        className="text-[11px] font-semibold tracking-[0.1em] uppercase text-brand-rose hover:text-brand-brown transition-colors">

            Clear All
          </button>
      }
      </div>

      {/* Categories */}
      <div className="space-y-4">
        <h4 className="pl-3 border-l-2 border-brand-rose font-serif text-[15px] text-brand-brown">Categories</h4>
        <div className="space-y-3">
          {CATEGORIES.map((cat) =>
        <label
          key={cat}
          className="flex items-center gap-3 cursor-pointer group">

              <div
            className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${selectedCategories.includes(cat) ? 'bg-brand-rose border-brand-rose' : 'border-brand-beige group-hover:border-brand-rose bg-brand-ivory'}`}>

                {selectedCategories.includes(cat) &&
            <CheckIcon className="w-3.5 h-3.5 text-brand-ivory" />
            }
              </div>
              <span className="text-sm text-brand-taupe group-hover:text-brand-brown transition-colors">
                {cat}
              </span>
            </label>
        )}
        </div>
      </div>

      {/* Skin Type */}
      <div className="space-y-4">
        <h4 className="pl-3 border-l-2 border-brand-rose font-serif text-[15px] text-brand-brown">Skin Type</h4>
        <div className="flex flex-wrap gap-2">
          {SKIN_TYPES.map((type) =>
        <button
          key={type}
          onClick={() => toggleSkinType(type)}
          className={`px-4 py-2 rounded-full text-sm transition-colors border ${selectedSkinTypes.includes(type) ? 'bg-brand-rose border-brand-rose text-brand-ivory' : 'bg-brand-ivory border-brand-beige text-brand-taupe hover:border-brand-rose'}`}>

              {type}
            </button>
        )}
        </div>
      </div>

      {/* In Stock Toggle */}
      <div className="flex items-center justify-between">
        <h4 className="pl-3 border-l-2 border-brand-rose font-serif text-[15px] text-brand-brown">In Stock Only</h4>
        <button
        onClick={() => {
          setInStockOnly(!inStockOnly);
          setCurrentPage(1);
        }}
        className={`w-11 h-6 rounded-full transition-colors relative ${inStockOnly ? 'bg-brand-rose' : 'bg-brand-beige'}`}>

          <div
          className={`absolute top-1 w-4 h-4 rounded-full bg-brand-ivory transition-transform ${inStockOnly ? 'left-6' : 'left-1'}`} />

        </button>
      </div>

      {/* Rating */}
      <div className="space-y-4">
        <h4 className="pl-3 border-l-2 border-brand-rose font-serif text-[15px] text-brand-brown">Star Rating</h4>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) =>
        <button
          key={star}
          onClick={() => {
            setMinRating(star === minRating ? 0 : star);
            setCurrentPage(1);
          }}
          className="p-1">

              <StarIcon
            className={`w-6 h-6 transition-colors ${star <= minRating ? 'fill-brand-gold text-brand-gold' : 'text-brand-beige hover:text-brand-gold'}`} />

            </button>
        )}
          {minRating > 0 &&
        <span className="text-sm text-brand-taupe ml-2">
              {minRating}+ stars
            </span>
        }
        </div>
      </div>
    </div>;

  return (
    <div className="min-h-screen bg-brand-ivory pt-24">
      <MetaTags title="Shop" description="Browse our full collection of clean botanical skincare — serums, moisturisers, cleansers, and more." />
      {/* Page Header */}
      <div className="bg-brand-espresso py-16 md:py-24 px-6 md:px-10">
        <div className="max-w-[1320px] mx-auto">
          <div className="flex items-center gap-2 text-xs text-brand-ivory/60 mb-6">
            <Link to="/" className="hover:text-brand-ivory transition-colors">
              Home
            </Link>
            <ChevronRightIcon className="w-3 h-3" />
            <span className="text-brand-ivory">Shop</span>
          </div>
          <div className="text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-rose mb-4">
            Lumière Skin Collection
          </div>
          <h1 className="font-serif text-4xl md:text-6xl text-brand-ivory">
            Every product, a ritual.
          </h1>
        </div>
      </div>

      <div className="max-w-[1320px] mx-auto px-6 md:px-10 py-12">
        {/* Mobile Filter Toggle & Sort Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-brand-beige">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsMobileFilterOpen(true)}
              className="md:hidden flex items-center gap-2 px-4 py-2 border border-brand-beige rounded-full text-sm font-medium text-brand-brown">

              <FilterIcon className="w-4 h-4" />
              Filters
              {activeFilterCount > 0 &&
              <span className="bg-brand-rose text-brand-ivory text-[10px] w-5 h-5 rounded-full flex items-center justify-center">
                  {activeFilterCount}
                </span>
              }
            </button>
            <span className="text-sm text-brand-taupe">
              {isLoading ? 'Loading...' : `Showing ${totalCount} products`}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm text-brand-taupe hidden sm:inline-block">
              Sort by:
            </span>
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => { setSortBy(e.target.value); setCurrentPage(1); }}
                className="appearance-none bg-transparent border border-brand-beige rounded-full px-4 py-2 pr-10 text-sm font-medium text-brand-brown focus:outline-none focus:border-brand-rose cursor-pointer">

                {SORT_OPTIONS.map((opt) =>
                <option key={opt} value={opt}>
                    {opt}
                  </option>
                )}
              </select>
              <ChevronRightIcon className="w-4 h-4 absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-brand-taupe pointer-events-none" />
            </div>
          </div>
        </div>

        <div className="flex gap-12">
          {/* Desktop Sidebar */}
          <aside className="hidden md:block w-[280px] shrink-0 sticky top-28 h-fit">
            <FilterSidebar />
          </aside>

          {/* Product Grid */}
          <div className="flex-1">
            {isLoading ?
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) =>
              <ProductSkeleton key={i} />
              )}
              </div> :
            products.length > 0 ?
            <>
                <motion.div
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                layout
                key={JSON.stringify([selectedCategories, selectedSkinTypes, inStockOnly, minRating, sortBy])}
                variants={{ visible: { transition: { staggerChildren: 0.06 } } }}
                initial="hidden"
                animate="visible">

                  <AnimatePresence mode="popLayout">
                    {products.map((product, i) =>
                  <motion.div
                    key={product.id}
                    layout
                    variants={{ hidden: { opacity: 0, y: 20, filter: 'blur(4px)' }, visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } } }}>

                        <ProductCard
                      product={product as any}
                      onAddToCart={(p) => addToCart({
                        productId: p.productId,
                        slug: p.slug,
                        name: p.name,
                        price: p.price,
                        image: p.image,
                        maxStock: p.maxStock,
                        category: p.category ?? '',
                        skinType: p.skinType ?? '',
                        subtotal: p.price,
                      })}
                      onToggleWishlist={(_, name) => toggleWishlist(product.slug, name)}
                      isInWishlist={isInWishlist(product.slug)} />

                      </motion.div>
                  )}
                  </AnimatePresence>
                </motion.div>

                {/* Pagination */}
                {totalPages > 1 &&
              <div className="flex items-center justify-center gap-2 mt-16">
                    <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-2 text-brand-taupe hover:text-brand-brown disabled:opacity-50">

                      <ChevronRightIcon className="w-5 h-5 rotate-180" />
                    </button>
                    {[...Array(totalPages)].map((_, i) =>
                <button
                  key={i}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm transition-colors ${currentPage === i + 1 ? 'bg-brand-rose text-brand-ivory' : 'border border-brand-beige text-brand-taupe hover:border-brand-rose'}`}>

                        {i + 1}
                      </button>
                )}
                    <button
                  onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="p-2 text-brand-taupe hover:text-brand-brown disabled:opacity-50">

                      <ChevronRightIcon className="w-5 h-5" />
                    </button>
                  </div>
              }
              </> :

            <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="w-20 h-20 mb-6 text-brand-sage/30">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="w-full h-full">
                    <path d="M12 22C6.5 22 2 17.5 2 12 2 6.5 6.5 2 12 2c5.5 0 10 4.5 10 10s-4.5 10-10 10z" />
                    <path d="M8 12c0-2.2 1.8-4 4-4s4 1.8 4 4-1.8 4-4 4-4-1.8-4-4z" />
                    <path d="M12 8v8M8 12h8" strokeLinecap="round" />
                  </svg>
                </div>
                <h3 className="font-serif text-2xl text-brand-brown mb-2">Nothing found</h3>
                <p className="text-brand-taupe text-sm mb-8 max-w-xs">Try adjusting your filters to discover the right ritual for your skin.</p>
                <button
                onClick={clearFilters}
                className="px-6 py-2.5 border border-brand-brown text-brand-brown text-[11px] tracking-[0.15em] uppercase hover:bg-brand-brown hover:text-brand-ivory transition-colors">

                  Clear Filters
                </button>
              </div>
            }
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {isMobileFilterOpen &&
        <>
            <motion.div
            initial={{
              opacity: 0
            }}
            animate={{
              opacity: 1
            }}
            exit={{
              opacity: 0
            }}
            onClick={() => setIsMobileFilterOpen(false)}
            className="fixed inset-0 bg-brand-espresso/40 backdrop-blur-sm z-40 md:hidden" />

            <motion.div
            initial={{
              y: '100%'
            }}
            animate={{
              y: 0
            }}
            exit={{
              y: '100%'
            }}
            transition={{
              type: 'spring',
              damping: 25,
              stiffness: 200
            }}
            className="fixed inset-x-0 bottom-0 h-[85vh] bg-brand-ivory rounded-t-3xl z-50 md:hidden flex flex-col overflow-hidden shadow-2xl">

              <div className="flex items-center justify-between p-6 border-b border-brand-beige bg-brand-ivory">
                <h2 className="font-serif text-2xl text-brand-brown">
                  Filters
                </h2>
                <button
                onClick={() => setIsMobileFilterOpen(false)}
                className="p-2 -mr-2 text-brand-taupe hover:text-brand-brown">

                  <XIcon className="w-6 h-6" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-6">
                <FilterSidebar />
              </div>
              <div className="p-6 border-t border-brand-beige bg-brand-ivory flex gap-4">
                <button
                onClick={clearFilters}
                className="flex-1 py-4 border border-brand-beige text-brand-brown rounded font-medium text-sm">

                  Clear
                </button>
                <button
                onClick={() => setIsMobileFilterOpen(false)}
                className="flex-1 py-4 bg-brand-rose text-brand-ivory rounded font-medium text-sm">

                  Show {totalCount} Results
                </button>
              </div>
            </motion.div>
          </>
        }
      </AnimatePresence>
    </div>);

}
