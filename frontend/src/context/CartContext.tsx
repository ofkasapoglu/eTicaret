import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { CartItem, CartSummary, Product } from '../types';
import cartService from '../services/cartService';
import { useAuth } from './AuthContext';

interface CartState {
  items: CartItem[];
  summary: CartSummary;
  isLoading: boolean;
  error: string | null;
}

type CartAction =
  | { type: 'CART_LOADING' }
  | { type: 'CART_LOADED'; payload: { items: CartItem[]; summary: CartSummary } }
  | { type: 'CART_ERROR'; payload: string }
  | { type: 'ADD_ITEM'; payload: CartItem }
  | { type: 'UPDATE_ITEM'; payload: CartItem }
  | { type: 'REMOVE_ITEM'; payload: string }
  | { type: 'CLEAR_CART' }
  | { type: 'UPDATE_SUMMARY'; payload: CartSummary }
  | { type: 'CLEAR_ERROR' };

interface CartContextType extends CartState {
  addToCart: (product: Product, quantity?: number) => Promise<void>;
  updateCartItem: (id: string, quantity: number) => Promise<void>;
  removeFromCart: (id: string) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
  clearError: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const initialState: CartState = {
  items: [],
  summary: {
    totalItems: 0,
    subtotal: 0,
    tax: 0,
    total: 0,
  },
  isLoading: false,
  error: null,
};

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'CART_LOADING':
      return {
        ...state,
        isLoading: true,
        error: null,
      };
    case 'CART_LOADED':
      return {
        ...state,
        items: action.payload.items,
        summary: action.payload.summary,
        isLoading: false,
        error: null,
      };
    case 'CART_ERROR':
      return {
        ...state,
        isLoading: false,
        error: action.payload,
      };
    case 'ADD_ITEM': {
      const existingItemIndex = state.items.findIndex(
        item => item.product.id === action.payload.product.id
      );

      let newItems: CartItem[];
      if (existingItemIndex >= 0) {
        newItems = [...state.items];
        newItems[existingItemIndex] = action.payload;
      } else {
        newItems = [...state.items, action.payload];
      }

      const newSummary = cartService.calculateLocalCartSummary(newItems);

      return {
        ...state,
        items: newItems,
        summary: newSummary,
        error: null,
      };
    }
    case 'UPDATE_ITEM': {
      const newItems = state.items.map(item =>
        item.id === action.payload.id ? action.payload : item
      );

      const newSummary = cartService.calculateLocalCartSummary(newItems);

      return {
        ...state,
        items: newItems,
        summary: newSummary,
        error: null,
      };
    }
    case 'REMOVE_ITEM': {
      const newItems = state.items.filter(item => item.id !== action.payload);
      const newSummary = cartService.calculateLocalCartSummary(newItems);

      return {
        ...state,
        items: newItems,
        summary: newSummary,
        error: null,
      };
    }
    case 'CLEAR_CART':
      return {
        ...state,
        items: [],
        summary: {
          totalItems: 0,
          subtotal: 0,
          tax: 0,
          total: 0,
        },
        error: null,
      };
    case 'UPDATE_SUMMARY':
      return {
        ...state,
        summary: action.payload,
      };
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };
    default:
      return state;
  }
}

interface CartProviderProps {
  children: ReactNode;
}

export function CartProvider({ children }: CartProviderProps) {
  const [state, dispatch] = useReducer(cartReducer, initialState);
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  // Load cart when authentication state changes
  useEffect(() => {
    if (!authLoading) {
      loadCart();
    }
  }, [isAuthenticated, authLoading]);

  const loadCart = async () => {
    try {
      dispatch({ type: 'CART_LOADING' });

      if (isAuthenticated) {
        // Load cart from server
        const cartData = await cartService.getCart();
        dispatch({
          type: 'CART_LOADED',
          payload: {
            items: cartData.cartItems,
            summary: cartData.summary,
          },
        });
      } else {
        // Load cart from local storage
        const localItems = cartService.getLocalCart();
        const localSummary = cartService.calculateLocalCartSummary(localItems);
        dispatch({
          type: 'CART_LOADED',
          payload: {
            items: localItems,
            summary: localSummary,
          },
        });
      }
    } catch (error: any) {
      dispatch({ type: 'CART_ERROR', payload: error.message });
    }
  };

  const addToCart = async (product: Product, quantity: number = 1) => {
    try {
      if (isAuthenticated) {
        // Add to server cart
        const cartItem = await cartService.addToCart(product.id, quantity);
        dispatch({ type: 'ADD_ITEM', payload: cartItem });
        
        // Refresh cart to get updated summary
        await refreshCart();
      } else {
        // Add to local cart
        cartService.addToLocalCart(product, quantity);
        const localItems = cartService.getLocalCart();
        const localSummary = cartService.calculateLocalCartSummary(localItems);
        
        dispatch({
          type: 'CART_LOADED',
          payload: {
            items: localItems,
            summary: localSummary,
          },
        });
      }
    } catch (error: any) {
      dispatch({ type: 'CART_ERROR', payload: error.message });
      throw error;
    }
  };

  const updateCartItem = async (id: string, quantity: number) => {
    try {
      if (isAuthenticated) {
        // Update server cart
        const cartItem = await cartService.updateCartItem(id, quantity);
        dispatch({ type: 'UPDATE_ITEM', payload: cartItem });
        
        // Refresh cart to get updated summary
        await refreshCart();
      } else {
        // Update local cart
        const item = state.items.find(item => item.id === id);
        if (item) {
          cartService.updateLocalCartItem(item.product.id, quantity);
          const localItems = cartService.getLocalCart();
          const localSummary = cartService.calculateLocalCartSummary(localItems);
          
          dispatch({
            type: 'CART_LOADED',
            payload: {
              items: localItems,
              summary: localSummary,
            },
          });
        }
      }
    } catch (error: any) {
      dispatch({ type: 'CART_ERROR', payload: error.message });
      throw error;
    }
  };

  const removeFromCart = async (id: string) => {
    try {
      if (isAuthenticated) {
        // Remove from server cart
        await cartService.removeFromCart(id);
        dispatch({ type: 'REMOVE_ITEM', payload: id });
        
        // Refresh cart to get updated summary
        await refreshCart();
      } else {
        // Remove from local cart
        const item = state.items.find(item => item.id === id);
        if (item) {
          cartService.removeFromLocalCart(item.product.id);
          const localItems = cartService.getLocalCart();
          const localSummary = cartService.calculateLocalCartSummary(localItems);
          
          dispatch({
            type: 'CART_LOADED',
            payload: {
              items: localItems,
              summary: localSummary,
            },
          });
        }
      }
    } catch (error: any) {
      dispatch({ type: 'CART_ERROR', payload: error.message });
      throw error;
    }
  };

  const clearCart = async () => {
    try {
      if (isAuthenticated) {
        // Clear server cart
        await cartService.clearCart();
      } else {
        // Clear local cart
        cartService.clearLocalCart();
      }
      
      dispatch({ type: 'CLEAR_CART' });
    } catch (error: any) {
      dispatch({ type: 'CART_ERROR', payload: error.message });
      throw error;
    }
  };

  const refreshCart = async () => {
    await loadCart();
  };

  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  const value: CartContextType = {
    ...state,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    refreshCart,
    clearError,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}

export default CartContext;

