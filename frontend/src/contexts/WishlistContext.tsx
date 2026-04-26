import React, { useCallback, useEffect, useState, createContext, useContext } from 'react';
import { useToast } from './ToastContext';
import { useAuth } from './AuthContext';
import api from '../api/client';

interface WishlistContextType {
  items: string[]; // Array of product slugs
  toggleWishlist: (slug: string, productName?: string) => void;
  isInWishlist: (slug: string) => boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { addToast } = useToast();
  const { isAuthenticated } = useAuth();

  const [items, setItems] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('lum_wishlist');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Persist to localStorage on every change
  useEffect(() => {
    localStorage.setItem('lum_wishlist', JSON.stringify(items));
  }, [items]);

  // Sync from backend when user logs in
  useEffect(() => {
    if (!isAuthenticated) return;
    api.get('/api/auth/wishlist/')
      .then(({ data }) => {
        setItems(data.slugs ?? []);
      })
      .catch(() => {});
  }, [isAuthenticated]);

  const toggleWishlist = useCallback(
    (slug: string, productName?: string) => {
      setItems((prev) => {
        const exists = prev.includes(slug);
        if (exists) {
          if (isAuthenticated) {
            api.delete('/api/auth/wishlist/', { data: { slug } }).catch(() => {});
          }
          return prev.filter((s) => s !== slug);
        } else {
          if (productName) {
            addToast({ type: 'success', title: 'Saved to Wishlist', message: productName });
          }
          if (isAuthenticated) {
            api.post('/api/auth/wishlist/', { slug }).catch(() => {});
          }
          return [...prev, slug];
        }
      });
    },
    [addToast, isAuthenticated]
  );

  const isInWishlist = useCallback((slug: string) => items.includes(slug), [items]);

  return (
    <WishlistContext.Provider value={{ items, toggleWishlist, isInWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}
