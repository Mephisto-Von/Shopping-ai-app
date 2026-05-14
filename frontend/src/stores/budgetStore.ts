import { create } from "zustand";

export interface BudgetCategory {
  id: string;
  name: string;
  limit: number;
  spent: number;
}

export interface Budget {
  id: string;
  name: string;
  totalLimit: number;
  totalSpent: number;
  categories: BudgetCategory[];
  month: string;
  createdAt: string;
}

function authHeaders(): Record<string, string> {
  const token = localStorage.getItem("auth_token");
  return token ? { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" } : { "Content-Type": "application/json" };
}

interface BudgetState {
  budgets: Budget[];
  activeBudget: Budget | null;
  isLoading: boolean;
  fetchBudgets: () => Promise<void>;
  createBudget: (budget: Omit<Budget, "id" | "createdAt">) => Promise<void>;
  updateBudget: (id: string, budget: Partial<Budget>) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
  setActiveBudget: (budget: Budget | null) => void;
}

export const useBudgetStore = create<BudgetState>((set) => ({
  budgets: [],
  activeBudget: null,
  isLoading: false,

  fetchBudgets: async () => {
    set({ isLoading: true });
    try {
      const res = await fetch("/api/budgets", { headers: authHeaders() });
      if (res.ok) {
        const data = await res.json();
        set({ budgets: data, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch {
      set({ isLoading: false });
    }
  },

  createBudget: async (budget) => {
    try {
      const res = await fetch("/api/budgets", {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(budget),
      });
      if (res.ok) {
        const data = await res.json();
        set((state) => ({ budgets: [...state.budgets, data] }));
      }
    } catch {
      // offline queue
      const queue = JSON.parse(localStorage.getItem("offline_queue") || "[]");
      queue.push({ type: "budgets", payload: budget, id: Date.now().toString(), timestamp: Date.now() });
      localStorage.setItem("offline_queue", JSON.stringify(queue));
    }
  },

  updateBudget: async (id, budget) => {
    try {
      const res = await fetch(`/api/budgets/${id}`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify(budget),
      });
      if (res.ok) {
        const data = await res.json();
        set((state) => ({
          budgets: state.budgets.map((b) => (b.id === id ? data : b)),
          activeBudget: state.activeBudget?.id === id ? data : state.activeBudget,
        }));
      }
    } catch {
      // offline
    }
  },

  deleteBudget: async (id) => {
    try {
      await fetch(`/api/budgets/${id}`, { method: "DELETE", headers: authHeaders() });
      set((state) => ({
        budgets: state.budgets.filter((b) => b.id !== id),
        activeBudget: state.activeBudget?.id === id ? null : state.activeBudget,
      }));
    } catch {
      // offline
    }
  },

  setActiveBudget: (budget) => set({ activeBudget: budget }),
}));
