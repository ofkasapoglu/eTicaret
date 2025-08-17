import apiService from './api';
import { Payment, PaymentMethodOption, PaymentMethod, CardDetails } from '../types';

interface ProcessPaymentData {
  orderId: string;
  paymentMethod: PaymentMethod;
  cardDetails?: CardDetails;
}

class PaymentService {
  async getPaymentMethods(): Promise<PaymentMethodOption[]> {
    const response = await apiService.get<{ paymentMethods: PaymentMethodOption[] }>('/payments/methods');
    
    if (response.success && response.data) {
      return response.data.paymentMethods;
    }
    
    throw new Error(response.message || 'Failed to get payment methods');
  }

  async processPayment(paymentData: ProcessPaymentData): Promise<Payment> {
    const response = await apiService.post<{ payment: Payment }>('/payments/process', paymentData);
    
    if (response.success && response.data) {
      return response.data.payment;
    }
    
    throw new Error(response.message || 'Payment processing failed');
  }

  async getPayment(id: string): Promise<Payment> {
    const response = await apiService.get<{ payment: Payment }>(`/payments/${id}`);
    
    if (response.success && response.data) {
      return response.data.payment;
    }
    
    throw new Error(response.message || 'Payment not found');
  }

  async refundPayment(id: string, reason: string): Promise<void> {
    const response = await apiService.post(`/payments/${id}/refund`, { reason });
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to process refund');
    }
  }

  // Utility methods
  getPaymentMethodName(method: PaymentMethod): string {
    const methodMap: { [key in PaymentMethod]: string } = {
      'CREDIT_CARD': 'Kredi Kartı',
      'DEBIT_CARD': 'Banka Kartı',
      'BANK_TRANSFER': 'Havale/EFT',
      'CASH_ON_DELIVERY': 'Kapıda Ödeme'
    };

    return methodMap[method] || method;
  }

  getPaymentStatusText(status: string): string {
    const statusMap: { [key: string]: string } = {
      'PENDING': 'Beklemede',
      'PROCESSING': 'İşleniyor',
      'COMPLETED': 'Tamamlandı',
      'FAILED': 'Başarısız',
      'CANCELLED': 'İptal Edildi',
      'REFUNDED': 'İade Edildi'
    };

    return statusMap[status] || status;
  }

  getPaymentStatusColor(status: string): string {
    const colorMap: { [key: string]: string } = {
      'PENDING': 'orange',
      'PROCESSING': 'blue',
      'COMPLETED': 'green',
      'FAILED': 'red',
      'CANCELLED': 'gray',
      'REFUNDED': 'purple'
    };

    return colorMap[status] || 'gray';
  }

  // Card validation methods
  validateCardNumber(cardNumber: string): boolean {
    // Remove spaces and non-digits
    const cleaned = cardNumber.replace(/\D/g, '');
    
    // Check length
    if (cleaned.length < 13 || cleaned.length > 19) {
      return false;
    }

    // Luhn algorithm
    let sum = 0;
    let isEven = false;

    for (let i = cleaned.length - 1; i >= 0; i--) {
      let digit = parseInt(cleaned.charAt(i), 10);

      if (isEven) {
        digit *= 2;
        if (digit > 9) {
          digit -= 9;
        }
      }

      sum += digit;
      isEven = !isEven;
    }

    return sum % 10 === 0;
  }

  validateExpiryDate(month: string, year: string): boolean {
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth() + 1;

    const expMonth = parseInt(month, 10);
    const expYear = parseInt(year, 10);

    if (expMonth < 1 || expMonth > 12) {
      return false;
    }

    if (expYear < currentYear) {
      return false;
    }

    if (expYear === currentYear && expMonth < currentMonth) {
      return false;
    }

    return true;
  }

  validateCVV(cvv: string): boolean {
    const cleaned = cvv.replace(/\D/g, '');
    return cleaned.length >= 3 && cleaned.length <= 4;
  }

  formatCardNumber(cardNumber: string): string {
    // Remove all non-digits
    const cleaned = cardNumber.replace(/\D/g, '');
    
    // Add spaces every 4 digits
    const formatted = cleaned.replace(/(.{4})/g, '$1 ').trim();
    
    return formatted;
  }

  getCardType(cardNumber: string): string {
    const cleaned = cardNumber.replace(/\D/g, '');
    
    if (cleaned.startsWith('4')) {
      return 'Visa';
    } else if (cleaned.startsWith('5') || cleaned.startsWith('2')) {
      return 'Mastercard';
    } else if (cleaned.startsWith('3')) {
      return 'American Express';
    }
    
    return 'Unknown';
  }

  maskCardNumber(cardNumber: string): string {
    const cleaned = cardNumber.replace(/\D/g, '');
    
    if (cleaned.length < 4) {
      return cardNumber;
    }
    
    const lastFour = cleaned.slice(-4);
    const masked = '**** **** **** ' + lastFour;
    
    return masked;
  }

  formatAmount(amount: number): string {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY'
    }).format(amount);
  }
}

export default new PaymentService();

