"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { CartDrawer } from "@/components/cart/cart-drawer";
import { authClient } from "@/lib/auth-client";

export type CartItem = {
  id: string;
  kind: "charm" | "gift-set";
  slug: string;
  name: string;
  priceFils: number;
  imageUrl: string | null;
  qty: number;
};

type CartState = {
  items: CartItem[];
  count: number;
  charmCount: number;
  subtotalFils: number;
  isOpen: boolean;
  justAdded: string | null;
  add: (item: Omit<CartItem, "qty">, qty?: number) => void;
  remove: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  openCart: () => void;
  closeCart: () => void;
};

/**
 * Every bag belongs to the account that is signed in. Guests share one scope.
 * A different account (or signing out) loads a different bag, so one person
 * never sees the charms in another person's bag.
 */
const SCOPE_PREFIX = "kizuna-cart-v2";
const GUEST_SCOPE = "guest";

function storageKey(scope: string) {
  return `${SCOPE_PREFIX}:${scope}`;
}

const CartContext = createContext<CartState | null>(null);

function readStoredCart(scope: string): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(storageKey(scope));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as CartItem).id === "string" &&
        typeof (item as CartItem).priceFils === "number" &&
        typeof (item as CartItem).qty === "number",
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending } = authClient.useSession();
  const [items, setItems] = useState<CartItem[]>([]);
  const [scope, setScope] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [justAdded, setJustAdded] = useState<string | null>(null);

  const nextScope = isPending ? null : (session?.user?.id ?? GUEST_SCOPE);

  // Load the bag of the account that just became active. Signing out, or
  // signing in as someone else, swaps the bag and closes the drawer.
  useEffect(() => {
    if (!nextScope || nextScope === scope) return;
    setScope(nextScope);
    setItems(readStoredCart(nextScope));
    setIsOpen(false);
    setJustAdded(null);
  }, [nextScope, scope]);

  useEffect(() => {
    if (!scope) return;
    try {
      window.localStorage.setItem(storageKey(scope), JSON.stringify(items));
    } catch {
      // A full or blocked storage should never break the page.
    }
  }, [items, scope]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    if (!justAdded) return;
    const timer = window.setTimeout(() => setJustAdded(null), 2200);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  const add = useCallback((item: Omit<CartItem, "qty">, qty = 1) => {
    setItems((current) => {
      const existing = current.find((entry) => entry.id === item.id);
      if (existing) {
        return current.map((entry) =>
          entry.id === item.id ? { ...entry, qty: Math.min(99, entry.qty + qty) } : entry,
        );
      }
      return [...current, { ...item, qty: Math.max(1, Math.min(99, qty)) }];
    });
    setJustAdded(item.id);
    setIsOpen(true);
  }, []);

  const remove = useCallback((id: string) => {
    setItems((current) => current.filter((entry) => entry.id !== id));
  }, []);

  const setQty = useCallback((id: string, qty: number) => {
    setItems((current) =>
      qty <= 0
        ? current.filter((entry) => entry.id !== id)
        : current.map((entry) =>
            entry.id === id ? { ...entry, qty: Math.min(99, Math.max(1, qty)) } : entry,
          ),
    );
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartState>(() => {
    const count = items.reduce((sum, item) => sum + item.qty, 0);
    const charmCount = items
      .filter((item) => item.kind === "charm")
      .reduce((sum, item) => sum + item.qty, 0);
    const subtotalFils = items.reduce((sum, item) => sum + item.priceFils * item.qty, 0);

    return {
      items,
      count,
      charmCount,
      subtotalFils,
      isOpen,
      justAdded,
      add,
      remove,
      setQty,
      clear,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
    };
  }, [items, isOpen, justAdded, add, remove, setQty, clear]);

  return (
    <CartContext.Provider value={value}>
      {children}
      <CartDrawer />
    </CartContext.Provider>
  );
}

export function useCart(): CartState {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return context;
}
