"use client";

import { createContext, useContext, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { changeLine, emptyShopping, lineKey, parseShopping, storageKey, type CartLine, type Shopping } from "@/lib/shopping";
import { productById } from "@/lib/catalogue";

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let current = emptyShopping;
let memoryOnly = false;

function getSnapshot() {
  if (memoryOnly) return current;
  try {
    const raw = localStorage.getItem(storageKey);
    if (cachedRaw !== raw) {
      current = parseShopping(raw);
      cachedRaw = raw;
    }
  } catch {
    memoryOnly = true;
  }
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  function onStorage(event: StorageEvent) {
    if (event.key === storageKey || event.key === null) listener();
  }
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener("storage", onStorage);
    listeners.delete(listener);
  };
}

function update(transform: (state: Shopping) => Shopping) {
  current = transform(getSnapshot());
  try {
    cachedRaw = JSON.stringify(current);
    localStorage.setItem(storageKey, cachedRaw);
  } catch {
    memoryOnly = true;
  }
  listeners.forEach(listener => listener());
}

const subscribeReady = () => () => {};
const ShopContext = createContext<{
  state: Shopping;
  ready: boolean;
  add: (line: CartLine) => void;
  edit: (previous: CartLine, next: CartLine) => void;
  remove: (line: CartLine) => void;
  toggleFavorite: (id: string) => void;
} | null>(null);

export function ShopProvider({ children }: { children: ReactNode }) {
  const state = useSyncExternalStore(subscribe, getSnapshot, () => emptyShopping);
  const ready = useSyncExternalStore(subscribeReady, () => true, () => false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [notice, setNotice] = useState("");
  function announce(message: string) {
    setNotice(message);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setNotice(""), 3000);
  }
  const value = {
    state,
    ready,
    add(line: CartLine) {
      update(previous => ({ ...previous, cart: changeLine(previous.cart, line) }));
      announce(`${productById.get(line.productId)?.name} added to cart`);
    },
    edit(previousLine: CartLine, next: CartLine) {
      update(previous => ({ ...previous, cart: changeLine(previous.cart, next, lineKey(previousLine), true) }));
    },
    remove(line: CartLine) {
      update(previous => ({ ...previous, cart: previous.cart.filter(item => lineKey(item) !== lineKey(line)) }));
      announce("Item removed from cart");
    },
    toggleFavorite(id: string) {
      const saved = getSnapshot().favorites.includes(id);
      update(previous => ({ ...previous, favorites: saved ? previous.favorites.filter(item => item !== id) : [...previous.favorites, id] }));
      announce(saved ? "Removed from wishlist" : "Saved to wishlist");
    },
  };
  return (
    <ShopContext.Provider value={value}>
      {children}
      <div role="status" className={notice ? "toast" : "sr-only"}>{notice}</div>
    </ShopContext.Provider>
  );
}

export function useShop() {
  const shop = useContext(ShopContext);
  if (!shop) throw new Error("Shopping controls require ShopProvider");
  return shop;
}
