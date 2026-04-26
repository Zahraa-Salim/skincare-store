import React, {
  useCallback,
  useMemo,
  useState,
  createContext,
  useContext,
  useEffect } from
'react';
import { useToast } from './ToastContext';
import { useAuth } from './AuthContext';
import api from '../api/client';

export interface CartItem {
  id: number;
  productId: number;
  slug: string;
  name: string;
  price: number;
  image: string | null;
  quantity: number;
  maxStock: number;
  category?: string;
  subtotal: number;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (item: Omit<CartItem, 'quantity' | 'id' | 'subtotal'>, quantity?: number) => Promise<void>;
  removeFromCart: (id: number) => Promise<void>;
  updateQuantity: (id: number, quantity: number) => Promise<void>;
  clearCart: () => void;
  cartCount: number;
  cartTotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: {children: React.ReactNode;}) {
  const [items, setItems] = useState<CartItem[]>([]);
  const { addToast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  // Hydrate from API on login
  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) return;

    api.get('/api/cart/')
      .then(({ data }) => {
        const parsed: CartItem[] = data.items.map((i: any) => ({
          id: i.id,
          productId: i.product.id,
          slug: i.product.slug,
          name: i.product.name,
          price: parseFloat(i.product.price),
          image: i.product.primary_image,
          quantity: i.quantity,
          maxStock: i.product.stock,
          category: i.product.category_name,
          subtotal: parseFloat(i.subtotal),
        }));
        setItems(parsed);
      })
      .catch(() => {});
  }, [isAuthenticated, authLoading]);

  const addToCart = useCallback(
    async (product: Omit<CartItem, 'quantity' | 'id' | 'subtotal'>, quantity = 1) => {
      if (isAuthenticated) {
        try {
          const { data } = await api.post('/api/cart/add/', {
            product_id: product.productId,
            quantity,
          });
          const parsed: CartItem[] = data.items.map((i: any) => ({
            id: i.id,
            productId: i.product.id,
            slug: i.product.slug,
            name: i.product.name,
            price: parseFloat(i.product.price),
            image: i.product.primary_image,
            quantity: i.quantity,
            maxStock: i.product.stock,
            category: i.product.category_name,
            subtotal: parseFloat(i.subtotal),
          }));
          setItems(parsed);
          addToast({
            type: 'cart',
            title: 'Added to ritual bag',
            message: product.name,
            image: product.image ?? undefined,
          });
        } catch (err: any) {
          const msg = err.response?.data?.error ?? 'Could not add to cart.';
          addToast({ type: 'error', title: 'Stock limit', message: msg });
          return;
        }
      } else {
        setItems((prev) => {
          const existing = prev.find((item) => item.productId === product.productId);
          if (existing) {
            const newQuantity = Math.min(
              existing.quantity + quantity,
              product.maxStock
            );
            if (newQuantity === existing.quantity) {
              addToast({
                type: 'info',
                title: 'Maximum stock reached',
                message: `You already have all available ${product.name} in your cart.`
              });
              return prev;
            }
            addToast({
              type: 'cart',
              title: 'Added to ritual bag',
              message: `${product.name} (x${newQuantity})`,
              image: product.image ?? ''
            });
            return prev.map((item) =>
              item.productId === product.productId ?
              { ...item, quantity: newQuantity, subtotal: product.price * newQuantity } :
              item
            );
          }
          addToast({
            type: 'cart',
            title: 'Added to ritual bag',
            message: product.name,
            image: product.image ?? ''
          });
          return [
            ...prev,
            { ...product, id: Date.now(), quantity, subtotal: product.price * quantity }
          ];
        });
      }
    },
    [isAuthenticated, addToast]
  );

  const removeFromCart = useCallback(async (id: number) => {
    if (isAuthenticated) {
      await api.delete(`/api/cart/items/${id}/`).catch(() => {});
    }
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, [isAuthenticated]);

  const updateQuantity = useCallback(async (id: number, quantity: number) => {
    if (isAuthenticated) {
      try {
        await api.patch(`/api/cart/items/${id}/`, { quantity });
        setItems((prev) => prev.map((item) =>
          item.id === id ? { ...item, quantity: Math.max(1, quantity), subtotal: item.price * Math.max(1, quantity) } : item
        ));
      } catch (err: any) {
        addToast({ type: 'error', title: 'Error', message: err.response?.data?.error ?? 'Update failed.' });
      }
    } else {
      setItems((prev) =>
        prev.map((item) => {
          if (item.id === id) {
            const newQuantity = Math.max(1, Math.min(quantity, item.maxStock));
            return { ...item, quantity: newQuantity, subtotal: item.price * newQuantity };
          }
          return item;
        })
      );
    }
  }, [isAuthenticated, addToast]);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const cartCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const cartTotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartTotal
      }}>

      {children}
    </CartContext.Provider>);
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}