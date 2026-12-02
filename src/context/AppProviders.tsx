"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { Locale, OrderItem } from "@/types";
import { UI_TEXT } from "@/lib/i18n";

type ThemeMode = "dark" | "light";

interface ToastMessage {
  id: number;
  title: string;
  detail?: string;
}

interface AppContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  locale: Locale;
  setLocale: (locale: Locale) => void;
  ui: Record<string, string>;
  cart: OrderItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (item: Omit<OrderItem, "lineTotal">, boxes?: number) => void;
  updateCartBoxes: (skuId: string, boxes: number) => void;
  removeFromCart: (skuId: string) => void;
  clearCart: () => void;
  cartTotalBoxes: number;
  cartSubtotal: number;
  notify: (title: string, detail?: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_THEME = "italanka_theme";
const STORAGE_LOCALE = "italanka_locale";
const STORAGE_CART = "italanka_b2b_cart";

export function AppProviders({ children }: { children: React.ReactNode }) {
  // Light (white + crimson) is the default; visitors can switch to dark.
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [locale, setLocaleState] = useState<Locale>("en");
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem(STORAGE_THEME);
      if (savedTheme === "dark" || savedTheme === "light") {
        setTheme(savedTheme);
        document.documentElement.classList.toggle("dark", savedTheme === "dark");
        document.documentElement.classList.toggle("light", savedTheme === "light");
      }
      const savedLocale = localStorage.getItem(STORAGE_LOCALE) as Locale | null;
      if (savedLocale === "en" || savedLocale === "it") {
        setLocaleState(savedLocale);
      }
      const savedCart = localStorage.getItem(STORAGE_CART);
      if (savedCart) {
        const parsed = JSON.parse(savedCart) as OrderItem[];
        if (Array.isArray(parsed)) setCart(parsed);
      }
    } catch {
      // Ignore storage errors in restricted contexts
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.classList.toggle("light", theme === "light");
    try {
      localStorage.setItem(STORAGE_THEME, theme);
    } catch {
      // Ignore
    }
  }, [theme, mounted]);

  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem(STORAGE_CART, JSON.stringify(cart));
    } catch {
      // Ignore
    }
  }, [cart, mounted]);

  const toggleTheme = () => {
    const root = document.documentElement;
    root.classList.add("theme-transition");
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
    window.setTimeout(() => root.classList.remove("theme-transition"), 450);
  };

  const setLocale = (nextLocale: Locale) => {
    setLocaleState(nextLocale);
    try {
      localStorage.setItem(STORAGE_LOCALE, nextLocale);
    } catch {
      // Ignore
    }
  };

  const notify = (title: string, detail?: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, title, detail }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const addToCart = (item: Omit<OrderItem, "lineTotal">, boxes = 1) => {
    setCart((prev) => {
      const idx = prev.findIndex((existing) => existing.skuId === item.skuId);
      if (idx > -1) {
        const updated = [...prev];
        const nextBoxes = updated[idx].boxesOrdered + boxes;
        updated[idx] = {
          ...updated[idx],
          boxesOrdered: nextBoxes,
          lineTotal: Number((item.unitPrice * item.boxQty * nextBoxes).toFixed(2)),
        };
        return updated;
      }
      const lineTotal = Number((item.unitPrice * item.boxQty * boxes).toFixed(2));
      return [...prev, { ...item, boxesOrdered: boxes, lineTotal }];
    });
    notify(UI_TEXT[locale].addedToast, `${item.skuCode} (${boxes} x ${item.boxQty} pcs)`);
  };

  const updateCartBoxes = (skuId: string, boxes: number) => {
    if (boxes <= 0) {
      removeFromCart(skuId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.skuId === skuId
          ? {
              ...item,
              boxesOrdered: boxes,
              lineTotal: Number((item.unitPrice * item.boxQty * boxes).toFixed(2)),
            }
          : item
      )
    );
  };

  const removeFromCart = (skuId: string) => {
    setCart((prev) => prev.filter((item) => item.skuId !== skuId));
  };

  const clearCart = () => setCart([]);

  const cartTotalBoxes = useMemo(
    () => cart.reduce((sum, item) => sum + item.boxesOrdered, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => Number(cart.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2)),
    [cart]
  );

  const value: AppContextValue = {
    theme,
    toggleTheme,
    locale,
    setLocale,
    ui: UI_TEXT[locale],
    cart,
    isCartOpen,
    setIsCartOpen,
    addToCart,
    updateCartBoxes,
    removeFromCart,
    clearCart,
    cartTotalBoxes,
    cartSubtotal,
    notify,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
      {/* Non-blocking Toast Stack */}
      <div className="pointer-events-none fixed bottom-6 right-6 z-[120] flex max-w-sm flex-col gap-2.5">
        <AnimatePresence initial={false}>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              className="pointer-events-auto flex items-center gap-3 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white px-4 py-3 shadow-lift"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
                <CheckCircle2 className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  {toast.title}
                </p>
                {toast.detail && (
                  <p className="truncate font-mono text-[11px] text-[var(--text-secondary)]">
                    {toast.detail}
                  </p>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProviders");
  }
  return ctx;
}
