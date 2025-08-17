import apiService from './api';
import { CartItem, CartSummary } from '../types';

class CartService {
  async getCart(): Promise<{ cartItems: CartItem[]; summary: CartSummary }> {
    const response = await apiService.get<{ cartItems: CartItem[]; summary: CartSummary }>('/cart');
    
    if (response.success && response.data) {
      return response.data;
    }
    
    throw new Error(response.message || 'Failed to get cart');
  }

  async addToCart(productId: string, quantity: number = 1): Promise<CartItem> {
    const response = await apiService.post<{ cartItem: CartItem }>('/cart/add', {
      productId,
      quantity
    });
    
    if (response.success && response.data) {
      return response.data.cartItem;
    }
    
    throw new Error(response.message || 'Failed to add item to cart');
  }

  async updateCartItem(id: string, quantity: number): Promise<CartItem> {
    const response = await apiService.put<{ cartItem: CartItem }>(`/cart/update/${id}`, {
      quantity
    });
    
    if (response.success && response.data) {
      return response.data.cartItem;
    }
    
    throw new Error(response.message || 'Failed to update cart item');
  }

  async removeFromCart(id: string): Promise<void> {
    const response = await apiService.delete(`/cart/remove/${id}`);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to remove item from cart');
    }
  }

  async clearCart(): Promise<void> {
    const response = await apiService.delete('/cart/clear');
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to clear cart');
    }
  }

  async getCartCount(): Promise<number> {
    const response = await apiService.get<{ count: number }>('/cart/count');
    
    if (response.success && response.data) {
      return response.data.count;
    }
    
    return 0;
  }

  // Utility methods for local cart management (when user is not logged in)
  getLocalCart(): CartItem[] {
    try {
      const cartStr = localStorage.getItem('localCart');
      return cartStr ? JSON.parse(cartStr) : [];
    } catch (error) {
      console.error('Error parsing local cart:', error);
      return [];
    }
  }

  setLocalCart(cartItems: CartItem[]): void {
    localStorage.setItem('localCart', JSON.stringify(cartItems));
  }

  addToLocalCart(product: any, quantity: number = 1): void {
    const localCart = this.getLocalCart();
    const existingItem = localCart.find(item => item.product.id === product.id);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      const newItem: CartItem = {
        id: `local_${Date.now()}`,
        quantity,
        product,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      localCart.push(newItem);
    }

    this.setLocalCart(localCart);
  }

  updateLocalCartItem(productId: string, quantity: number): void {
    const localCart = this.getLocalCart();
    const item = localCart.find(item => item.product.id === productId);

    if (item) {
      if (quantity <= 0) {
        this.removeFromLocalCart(productId);
      } else {
        item.quantity = quantity;
        item.updatedAt = new Date().toISOString();
        this.setLocalCart(localCart);
      }
    }
  }

  removeFromLocalCart(productId: string): void {
    const localCart = this.getLocalCart();
    const filteredCart = localCart.filter(item => item.product.id !== productId);
    this.setLocalCart(filteredCart);
  }

  clearLocalCart(): void {
    localStorage.removeItem('localCart');
  }

  getLocalCartCount(): number {
    const localCart = this.getLocalCart();
    return localCart.reduce((total, item) => total + item.quantity, 0);
  }

  calculateLocalCartSummary(cartItems: CartItem[]): CartSummary {
    const subtotal = cartItems.reduce((total, item) => {
      return total + (parseFloat(item.product.price.toString()) * item.quantity);
    }, 0);

    const taxRate = 0.18; // 18% KDV
    const tax = subtotal * taxRate;
    const total = subtotal + tax;
    const totalItems = cartItems.reduce((total, item) => total + item.quantity, 0);

    return {
      totalItems,
      subtotal: parseFloat(subtotal.toFixed(2)),
      tax: parseFloat(tax.toFixed(2)),
      total: parseFloat(total.toFixed(2))
    };
  }

  // Sync local cart with server when user logs in
  async syncLocalCartWithServer(): Promise<void> {
    const localCart = this.getLocalCart();
    
    if (localCart.length === 0) {
      return;
    }

    try {
      // Add each local cart item to server
      for (const item of localCart) {
        await this.addToCart(item.product.id, item.quantity);
      }

      // Clear local cart after successful sync
      this.clearLocalCart();
    } catch (error) {
      console.error('Failed to sync local cart with server:', error);
      // Keep local cart if sync fails
    }
  }
}

export default new CartService();

