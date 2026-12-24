"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  packageLabel: string;
  imageUrl: string | null;
  retailPrice: number;
  wholesaleActive: boolean;
  wholesalePrice: number | null;
  wholesaleMinQty: number | null;
  stock: number;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  isLoaded: boolean;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  syncProducts: (
    freshProducts: Array<{
      id: string;
      name: string;
      slug: string;
      packageLabel: string;
      imageUrl: string | null;
      retailPrice: number;
      wholesaleActive: boolean;
      wholesalePrice: number | null;
      wholesaleMinQty: number | null;
      stock: number;
      isActive: boolean;
    }>
  ) => void;
}

const STORAGE_KEY = "raja_rice_cart_v1";

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      // ignore storage errors
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items, isLoaded]);

  const addItem = useCallback((item: Omit<CartItem, "quantity">, quantity = 1) => {
    const safeQty = Math.max(1, Math.floor(quantity));
    setItems((prev) => {
      const idx = prev.findIndex((x) => x.productId === item.productId);
      if (idx >= 0) {
        const next = [...prev];
        const maxStock = Math.max(1, item.stock);
        const newQty = Math.min(maxStock, next[idx].quantity + safeQty);
        next[idx] = { ...item, quantity: newQty };
        return next;
      }
      return [...prev, { ...item, quantity: Math.min(Math.max(1, item.stock), safeQty) }];
    });
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    setItems((prev) => {
      if (quantity <= 0) {
        return prev.filter((x) => x.productId !== productId);
      }
      return prev.map((x) => {
        if (x.productId !== productId) return x;
        const maxStock = x.stock > 0 ? x.stock : quantity;
        return { ...x, quantity: Math.min(maxStock, Math.floor(quantity)) };
      });
    });
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((x) => x.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const syncProducts = useCallback(
    (
      freshProducts: Array<{
        id: string;
        name: string;
        slug: string;
        packageLabel: string;
        imageUrl: string | null;
        retailPrice: number;
        wholesaleActive: boolean;
        wholesalePrice: number | null;
        wholesaleMinQty: number | null;
        stock: number;
        isActive: boolean;
      }>
    ) => {
      const map = new Map(freshProducts.map((p) => [p.id, p]));
      setItems((prev) =>
        prev
          .map((item) => {
            const fresh = map.get(item.productId);
            if (!fresh || !fresh.isActive) return null;
            return {
              ...item,
              slug: fresh.slug,
              name: fresh.name,
              packageLabel: fresh.packageLabel,
              imageUrl: fresh.imageUrl,
              retailPrice: fresh.retailPrice,
              wholesaleActive: fresh.wholesaleActive,
              wholesalePrice: fresh.wholesalePrice,
              wholesaleMinQty: fresh.wholesaleMinQty,
              stock: fresh.stock,
            };
          })
          .filter((x): x is CartItem => x !== null)
      );
    },
    []
  );

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        isLoaded,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        syncProducts,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart harus digunakan di dalam CartProvider");
  }
  return ctx;
}
