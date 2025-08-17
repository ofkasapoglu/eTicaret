import apiService from './api';
import { Product, Category, ProductFilters, PaginatedResponse } from '../types';

class ProductService {
  async getProducts(filters: ProductFilters = {}): Promise<PaginatedResponse<{ products: Product[] }>> {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });

    const response = await apiService.get<{ products: Product[] }>(`/products?${params.toString()}`);
    return response as PaginatedResponse<{ products: Product[] }>;
  }

  async getProductBySlug(slug: string): Promise<{ product: Product; relatedProducts: Product[] }> {
    const response = await apiService.get<{ product: Product; relatedProducts: Product[] }>(`/products/${slug}`);
    
    if (response.success && response.data) {
      return response.data;
    }
    
    throw new Error(response.message || 'Product not found');
  }

  async getFeaturedProducts(limit: number = 8): Promise<Product[]> {
    const response = await apiService.get<{ products: Product[] }>(`/products/featured?limit=${limit}`);
    
    if (response.success && response.data) {
      return response.data.products;
    }
    
    throw new Error(response.message || 'Failed to get featured products');
  }

  async searchProducts(query: string, filters: Omit<ProductFilters, 'search'> = {}): Promise<PaginatedResponse<{ products: Product[] }>> {
    const searchFilters = { ...filters, search: query };
    return this.getProducts(searchFilters);
  }

  // Category methods
  async getCategories(): Promise<Category[]> {
    const response = await apiService.get<{ categories: Category[] }>('/categories');
    
    if (response.success && response.data) {
      return response.data.categories;
    }
    
    throw new Error(response.message || 'Failed to get categories');
  }

  async getCategoryBySlug(slug: string, filters: ProductFilters = {}): Promise<PaginatedResponse<{ category: Category; products: Product[] }>> {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });

    const response = await apiService.get<{ category: Category; products: Product[] }>(`/categories/${slug}?${params.toString()}`);
    return response as PaginatedResponse<{ category: Category; products: Product[] }>;
  }

  async getCategoryTree(): Promise<Category[]> {
    const response = await apiService.get<{ categories: Category[] }>('/categories/tree');
    
    if (response.success && response.data) {
      return response.data.categories;
    }
    
    throw new Error(response.message || 'Failed to get category tree');
  }

  // Admin methods
  async createProduct(productData: Partial<Product>): Promise<Product> {
    const response = await apiService.post<{ product: Product }>('/products', productData);
    
    if (response.success && response.data) {
      return response.data.product;
    }
    
    throw new Error(response.message || 'Failed to create product');
  }

  async updateProduct(id: string, productData: Partial<Product>): Promise<Product> {
    const response = await apiService.put<{ product: Product }>(`/products/${id}`, productData);
    
    if (response.success && response.data) {
      return response.data.product;
    }
    
    throw new Error(response.message || 'Failed to update product');
  }

  async deleteProduct(id: string): Promise<void> {
    const response = await apiService.delete(`/products/${id}`);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to delete product');
    }
  }

  async createCategory(categoryData: Partial<Category>): Promise<Category> {
    const response = await apiService.post<{ category: Category }>('/categories', categoryData);
    
    if (response.success && response.data) {
      return response.data.category;
    }
    
    throw new Error(response.message || 'Failed to create category');
  }

  async updateCategory(id: string, categoryData: Partial<Category>): Promise<Category> {
    const response = await apiService.put<{ category: Category }>(`/categories/${id}`, categoryData);
    
    if (response.success && response.data) {
      return response.data.category;
    }
    
    throw new Error(response.message || 'Failed to update category');
  }

  async deleteCategory(id: string): Promise<void> {
    const response = await apiService.delete(`/categories/${id}`);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to delete category');
    }
  }
}

export default new ProductService();

