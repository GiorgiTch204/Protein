import { create } from "zustand";

let idCounter = 0;

/**
 * Minimal toast store — decoupled from Radix so any component can push a
 * toast via `useToastStore.getState().toast(...)` without hooks.
 */
export const useToastStore = create((set) => ({
  toasts: [],

  toast: ({ title, description, variant = "default", duration = 3500 }) => {
    const id = ++idCounter;
    set((state) => ({
      toasts: [...state.toasts, { id, title, description, variant, duration }],
    }));
    return id;
  },

  dismiss: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));

export function toast(opts) {
  return useToastStore.getState().toast(opts);
}
