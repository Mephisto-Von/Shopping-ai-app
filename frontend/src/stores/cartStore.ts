import { create } from "zustand";

export interface CartItem {
  id: string;
  productId: string;
  title: string;
  price: number;
  image: string;
  quantity: number;
  store?: string;
}

function authHeaders(): Record<string, string> {
  const token = localStorage.getItem("auth_token");
  return token ? { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" } : { "Content-Type": "application/json" };
}

interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  syncToBackend: () => Promise<void>;
  fetchFromBackend: () => Promise<void>;
  total: () => number;
  itemCount: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: JSON.parse(localStorage.getItem("cart") || "[]"),

  addItem: (item) => {
    set((state) => {
      const existing = state.items.find((i) => i.id === item.id);
      let newItems: CartItem[];
      if (existing) {
        newItems = state.items.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      } else {
        newItems = [...state.items, { ...item, quantity: 1 }];
      }
      localStorage.setItem("cart", JSON.stringify(newItems));
      return { items: newItems };
    });
  },

  removeItem: (id) => {
    set((state) => {
      const newItems = state.items.filter((i) => i.id !== id);
      localStorage.setItem("cart", JSON.stringify(newItems));
      return { items: newItems };
    });
  },

  updateQuantity: (id, quantity) => {
    if (quantity <= 0) {
      get().removeItem(id);
      return;
    }
    set((state) => {
      const newItems = state.items.map((i) =>
        i.id === id ? { ...i, quantity } : i
      );
      localStorage.setItem("cart", JSON.stringify(newItems));
      return { items: newItems };
    });
  },

  clearCart: () => {
    localStorage.removeItem("cart");
    set({ items: [] });
  },

  syncToBackend: async () => {
    const items = get().items;
    if (items.length === 0 || !localStorage.getItem("auth_token")) return;
    try {
      await fetch("/api/cart/sync", {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })) }),
      });
    } catch {
      // will retry on next sync
    }
  },

  fetchFromBackend: async () => {
    const token = localStorage.getItem("auth_token");
    if (!token) return;
    try {
      const res = await fetch("/api/cart", { headers: authHeaders() });
      if (res.ok) {
        const data = await res.json();
        if (data.items?.length) {
          const merged = [...get().items];
          for (const item of data.items) {
            const existing = merged.find((i) => i.productId === item.productId);
            if (existing) {
              existing.quantity = Math.max(existing.quantity, item.quantity);
            } else {
              merged.push({ id: item.productId, productId: item.productId, title: item.title || "", price: item.price || 0, image: item.image || "", quantity: item.quantity });
            }
          }
          localStorage.setItem("cart", JSON.stringify(merged));
          set({ items: merged });
        }
      }
    } catch {}
  },

  total: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),

  itemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
}));
