import apiService from './api';
import { User, Address } from '../types';

interface UpdateProfileData {
  firstName: string;
  lastName: string;
  phone?: string;
}

interface CreateAddressData {
  title: string;
  fullName: string;
  phone: string;
  address: string;
  city: string;
  district: string;
  zipCode: string;
  isDefault?: boolean;
}

class UserService {
  async getProfile(): Promise<User> {
    const response = await apiService.get<{ user: User }>('/users/profile');
    
    if (response.success && response.data) {
      // Update stored user data
      localStorage.setItem('user', JSON.stringify(response.data.user));
      return response.data.user;
    }
    
    throw new Error(response.message || 'Failed to get profile');
  }

  async updateProfile(profileData: UpdateProfileData): Promise<User> {
    const response = await apiService.put<{ user: User }>('/users/profile', profileData);
    
    if (response.success && response.data) {
      // Update stored user data
      localStorage.setItem('user', JSON.stringify(response.data.user));
      return response.data.user;
    }
    
    throw new Error(response.message || 'Failed to update profile');
  }

  // Address methods
  async getAddresses(): Promise<Address[]> {
    const response = await apiService.get<{ addresses: Address[] }>('/users/addresses');
    
    if (response.success && response.data) {
      return response.data.addresses;
    }
    
    throw new Error(response.message || 'Failed to get addresses');
  }

  async addAddress(addressData: CreateAddressData): Promise<Address> {
    const response = await apiService.post<{ address: Address }>('/users/addresses', addressData);
    
    if (response.success && response.data) {
      return response.data.address;
    }
    
    throw new Error(response.message || 'Failed to add address');
  }

  async updateAddress(id: string, addressData: CreateAddressData): Promise<Address> {
    const response = await apiService.put<{ address: Address }>(`/users/addresses/${id}`, addressData);
    
    if (response.success && response.data) {
      return response.data.address;
    }
    
    throw new Error(response.message || 'Failed to update address');
  }

  async deleteAddress(id: string): Promise<void> {
    const response = await apiService.delete(`/users/addresses/${id}`);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to delete address');
    }
  }

  async setDefaultAddress(id: string): Promise<Address> {
    const response = await apiService.put<{ address: Address }>(`/users/addresses/${id}/default`);
    
    if (response.success && response.data) {
      return response.data.address;
    }
    
    throw new Error(response.message || 'Failed to set default address');
  }

  // Utility methods
  getDefaultAddress(addresses: Address[]): Address | null {
    return addresses.find(address => address.isDefault) || null;
  }

  formatAddress(address: Address): string {
    return `${address.address}, ${address.district}/${address.city} ${address.zipCode}`;
  }

  validatePhoneNumber(phone: string): boolean {
    // Turkish phone number validation
    const phoneRegex = /^(\+90|0)?[5][0-9]{9}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
  }

  formatPhoneNumber(phone: string): string {
    // Format Turkish phone number
    const cleaned = phone.replace(/\D/g, '');
    
    if (cleaned.startsWith('90')) {
      return `+${cleaned}`;
    } else if (cleaned.startsWith('5') && cleaned.length === 10) {
      return `+90${cleaned}`;
    } else if (cleaned.startsWith('05') && cleaned.length === 11) {
      return `+90${cleaned.substring(1)}`;
    }
    
    return phone;
  }

  validateZipCode(zipCode: string): boolean {
    // Turkish zip code validation (5 digits)
    const zipRegex = /^[0-9]{5}$/;
    return zipRegex.test(zipCode);
  }
}

export default new UserService();

