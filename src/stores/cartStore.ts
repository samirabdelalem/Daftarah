import { create } from 'zustand';
import { produce } from 'immer';

export interface Product {
  id: string;
  name: string;
  price: number;
  image?: string;
  category?: string;
}

interface CartItem {
  product: Product;
  qty: number;
  note?: string;
}

interface CartState {
  items: CartItem[];
  customerId: string | null;
  transactionType: 'sale' | 'purchase' | 'return_sale' | 'return_purchase';
  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  updateQty: (productId: string, qty: number) => void;
  clearCart: () => void;
  setCustomer: (customerId: string | null) => void;
  setTransactionType: (type: 'sale' | 'purchase' | 'return_sale' | 'return_purchase') => void;
  total: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  customerId: null,
  transactionType: 'sale',
  addItem: (product) => set(produce((state: CartState) => {
    const existing = state.items.find(i => i.product.id === product.id);
    if (existing) {
      existing.qty += 1;
    } else {
      state.items.push({ product, qty: 1 });
    }
  })),
  removeItem: (productId) => set(produce((state: CartState) => {
    const index = state.items.findIndex(i => i.product.id === productId);
    if (index !== -1) state.items.splice(index, 1);
  })),
  updateQty: (productId, qty) => set(produce((state: CartState) => {
    const item = state.items.find(i => i.product.id === productId);
    if (item) {
      if (qty <= 0) {
        const index = state.items.findIndex(i => i.product.id === productId);
        state.items.splice(index, 1);
      } else {
        item.qty = qty;
      }
    }
  })),
  clearCart: () => set({ items: [], customerId: null }),
  setCustomer: (customerId) => set({ customerId }),
  setTransactionType: (type) => set({ transactionType: type }),
  total: () => {
    return get().items.reduce((sum, item) => sum + (item.product.price * item.qty), 0);
  },
}));
