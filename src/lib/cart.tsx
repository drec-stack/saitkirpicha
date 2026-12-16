"use client";

import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from "react";
import { getProduct } from "@/data/products";

export interface CartItem {
  productId: string;
  qty: number; // в единицах товара (шт, м³, мешок...)
}

interface CartCtx {
  items: CartItem[];
  add: (productId: string, qty: number) => void;
  remove: (productId: string) => void;
  setQty: (productId: string, qty: number) => void;
  clear: () => void;
  count: number;
  total: number;
}

const Ctx = createContext<CartCtx | null>(null);
const LS_KEY = "kirpich-cart-v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(LS_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  const value = useMemo<CartCtx>(() => {
    const add = (productId: string, qty: number) =>
      setItems((prev) => {
        const ex = prev.find((i) => i.productId === productId);
        if (ex) return prev.map((i) => (i.productId === productId ? { ...i, qty: i.qty + qty } : i));
        return [...prev, { productId, qty }];
      });
    const remove = (productId: string) => setItems((prev) => prev.filter((i) => i.productId !== productId));
    const setQty = (productId: string, qty: number) =>
      setItems((prev) =>
        qty <= 0 ? prev.filter((i) => i.productId !== productId) : prev.map((i) => (i.productId === productId ? { ...i, qty } : i)),
      );
    const clear = () => setItems([]);

    let count = 0;
    let total = 0;
    for (const i of items) {
      const p = getProduct(i.productId);
      if (!p) continue;
      count += i.qty;
      total += i.qty * p.price;
    }
    return { items, add, remove, setQty, clear, count, total };
  }, [items]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart outside provider");
  return ctx;
}
