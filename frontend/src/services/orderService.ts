import apiService from './api';
import { Order, PaginatedResponse } from '../types';

interface CreateOrderData {
  shippingAddressId: string;
  notes?: string;
}

class OrderService {
  async getOrders(page: number = 1, limit: number = 10, status?: string): Promise<PaginatedResponse<{ orders: Order[] }>> {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString()
    });

    if (status) {
      params.append('status', status);
    }

    const response = await apiService.get<{ orders: Order[] }>(`/orders?${params.toString()}`);
    return response as PaginatedResponse<{ orders: Order[] }>;
  }

  async getOrderById(id: string): Promise<Order> {
    const response = await apiService.get<{ order: Order }>(`/orders/${id}`);
    
    if (response.success && response.data) {
      return response.data.order;
    }
    
    throw new Error(response.message || 'Order not found');
  }

  async createOrder(orderData: CreateOrderData): Promise<Order> {
    const response = await apiService.post<{ order: Order }>('/orders', orderData);
    
    if (response.success && response.data) {
      return response.data.order;
    }
    
    throw new Error(response.message || 'Failed to create order');
  }

  async cancelOrder(id: string): Promise<void> {
    const response = await apiService.put(`/orders/${id}/cancel`);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to cancel order');
    }
  }

  // Utility methods
  getOrderStatusText(status: string): string {
    const statusMap: { [key: string]: string } = {
      'PENDING': 'Beklemede',
      'CONFIRMED': 'Onaylandı',
      'PROCESSING': 'Hazırlanıyor',
      'SHIPPED': 'Kargoya Verildi',
      'DELIVERED': 'Teslim Edildi',
      'CANCELLED': 'İptal Edildi',
      'REFUNDED': 'İade Edildi'
    };

    return statusMap[status] || status;
  }

  getOrderStatusColor(status: string): string {
    const colorMap: { [key: string]: string } = {
      'PENDING': 'orange',
      'CONFIRMED': 'blue',
      'PROCESSING': 'purple',
      'SHIPPED': 'cyan',
      'DELIVERED': 'green',
      'CANCELLED': 'red',
      'REFUNDED': 'gray'
    };

    return colorMap[status] || 'gray';
  }

  canCancelOrder(order: Order): boolean {
    return ['PENDING', 'CONFIRMED'].includes(order.status);
  }

  formatOrderNumber(orderNumber: string): string {
    return orderNumber.replace(/^ORD-/, '#');
  }

  calculateOrderTotal(order: Order): number {
    return order.totalAmount + order.shippingCost + order.taxAmount - order.discountAmount;
  }
}

export default new OrderService();

